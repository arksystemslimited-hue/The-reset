import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { sendTransactionalEmail, getMailConfig, verifyPasscodeOrSecret } from './api/send-email.ts';
import { injectSeoMetadata } from './server-seo.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const TARGET_ORGANIZER_EMAIL = process.env.GMAIL_USER || 'thereset.startwiser@gmail.com';

app.use(express.json());

// Ensure data directory exists
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const REGISTRATIONS_FILE = path.join(DATA_DIR, 'registrations.json');
const SERVER_AUTH_FILE = path.join(DATA_DIR, 'server_auth.json');
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'admin_audit_logs.json');
const ARTICLES_FILE = path.join(DATA_DIR, 'articles.json');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');

// Initialize files if not existing
if (!fs.existsSync(REGISTRATIONS_FILE)) {
  fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(SERVER_AUTH_FILE)) {
  fs.writeFileSync(
    SERVER_AUTH_FILE,
    JSON.stringify({
      email: TARGET_ORGANIZER_EMAIL,
      accessToken: null,
      savedAt: null,
    }, null, 2)
  );
}

if (!fs.existsSync(ANALYTICS_FILE)) {
  fs.writeFileSync(
    ANALYTICS_FILE,
    JSON.stringify({
      totalViews: 0,
      daily: {},
    }, null, 2)
  );
}

if (!fs.existsSync(AUDIT_LOGS_FILE)) {
  fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(ARTICLES_FILE)) {
  fs.writeFileSync(ARTICLES_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(SUBMISSIONS_FILE)) {
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify([], null, 2));
}

// Helpers
function getSavedServerAuth(): { email: string; accessToken: string | null; savedAt: string | null } {
  try {
    const content = fs.readFileSync(SERVER_AUTH_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { email: TARGET_ORGANIZER_EMAIL, accessToken: null, savedAt: null };
  }
}

function saveServerAuth(token: string, email?: string) {
  const data = {
    email: email || TARGET_ORGANIZER_EMAIL,
    accessToken: token,
    savedAt: new Date().toISOString(),
  };
  fs.writeFileSync(SERVER_AUTH_FILE, JSON.stringify(data, null, 2));
}

function getAnalyticsData(): { totalViews: number; daily: Record<string, number> } {
  try {
    const content = fs.readFileSync(ANALYTICS_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { totalViews: 0, daily: {} };
  }
}

function recordPageView() {
  try {
    const data = getAnalyticsData();
    data.totalViews = (data.totalViews || 0) + 1;
    const today = new Date().toISOString().split('T')[0];
    data.daily[today] = (data.daily[today] || 0) + 1;
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2));
    return data.totalViews;
  } catch (err) {
    console.error('Failed to log page view:', err);
    return 0;
  }
}

function base64UrlEncode(str: string): string {
  const buffer = Buffer.from(str, 'utf-8');
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function sendWelcomeEmailServer(params: {
  toEmail: string;
  toName: string;
}): Promise<{ success: boolean; error?: string }> {
  const { toEmail, toName } = params;
  const subject = 'Welcome to The Reset — Your 30-Day Guided Journey';
  const bodyText = [
    `Dear ${toName},`,
    ``,
    `Thank you for reserving your spot for The Reset — a guided 30-day experience to reflect on your year, gain clarity, realign priorities, and prepare for the year ahead.`,
    ``,
    `Key Details:`,
    `• Starts: 15 November 2026`,
    `• Duration: 30 days`,
    `• Format: Virtual / Online`,
    `• Investment: KSh 1,000 (includes the participant workbook)`,
    ``,
    `Next Step — Payment via M-Pesa:`,
    `To confirm and secure your spot, please complete payment:`,
    `• Paybill: 542542`,
    `• Account Number: 02407742106150`,
    `• Amount: KSh 1,000`,
    ``,
    `Please note that your spot is confirmed once payment has been verified.`,
    ``,
    `Have questions or need to send your confirmation message?`,
    `Reach us directly on WhatsApp at +254 722 161 957.`,
    ``,
    `"Don't start over. Start wiser."`,
    ``,
    `Warm regards,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
  ].join('\r\n');

  // Strategy 1: Check if GMAIL_APP_PASSWORD is set in environment
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  if (appPassword) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: TARGET_ORGANIZER_EMAIL,
          pass: appPassword.replace(/\s+/g, ''),
        },
      });

      await transporter.sendMail({
        from: `"The Reset" <${TARGET_ORGANIZER_EMAIL}>`,
        to: toEmail,
        subject,
        text: bodyText,
      });

      return { success: true };
    } catch (smtpErr: any) {
      console.warn('Server SMTP error, falling back to OAuth:', smtpErr?.message);
    }
  }

  // Strategy 2: OAuth Bearer token
  const auth = getSavedServerAuth();
  const token = auth.accessToken || (params as any).token;

  if (!token) {
    return {
      success: false,
      error: 'No active server authorization token found for thereset.startwiser@gmail.com',
    };
  }

  const rfc2822 = [
    `To: <${toEmail}>`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 7bit`,
    ``,
    bodyText,
  ].join('\r\n');

  const encodedEmail = base64UrlEncode(rfc2822);

  try {
    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: encodedEmail,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errDetail = (errData as any).error?.message || response.statusText;
      return { success: false, error: errDetail };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error during Gmail API send';
    return { success: false, error: msg };
  }
}

// -------------------------------------------------------------
// Public Endpoints
// -------------------------------------------------------------

// Page view tracker
app.post('/api/analytics/view', (_req, res) => {
  const views = recordPageView();
  res.json({ success: true, views });
});

// Registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedPhone = String(phone).trim();
    const timestamp = new Date().toISOString();
    const registrationId = 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    const newRecord = {
      id: registrationId,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      createdAt: timestamp,
      emailDispatched: false,
    };

    // 1. Attempt background email dispatch to participant
    let emailSent = false;
    let emailMessageId: string | null = null;
    let emailError: string | null = null;

    const emailResult = await sendTransactionalEmail({
      toEmail: trimmedEmail,
      toName: trimmedName,
      type: 'registration_confirmation',
    });

    if (emailResult.success) {
      emailSent = true;
      emailMessageId = emailResult.messageId || null;
      newRecord.emailDispatched = true;
    } else {
      emailError = emailResult.error || null;
      console.warn('Server-side email dispatch notice:', emailResult.error);
    }

    // 2. Immediate Organizer notification alert to thereset.startwiser@gmail.com
    let organizerAlertSent = false;
    try {
      const alertResult = await sendTransactionalEmail({
        toEmail: TARGET_ORGANIZER_EMAIL,
        toName: 'The Reset Admin',
        type: 'organizer_registration_alert',
        registrantName: trimmedName,
        registrantEmail: trimmedEmail,
        registrantPhone: trimmedPhone,
        registrationId: newRecord.id,
        registeredAt: timestamp,
      });
      organizerAlertSent = alertResult.success;
      if (!alertResult.success) {
        console.warn('Organizer registration alert notice:', alertResult.error);
      }
    } catch (alertErr) {
      console.warn('Organizer alert dispatch error:', alertErr);
    }

    // Save registration
    try {
      const current = JSON.parse(fs.readFileSync(REGISTRATIONS_FILE, 'utf-8'));
      current.push(newRecord);
      fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify(current, null, 2));
    } catch (saveErr) {
      console.error('Failed to save to registrations.json:', saveErr);
    }

    const mailConfig = getMailConfig();

    return res.json({
      success: true,
      registrationId: newRecord.id,
      emailSent,
      organizerAlertSent,
      emailMessageId,
      emailError,
      diagnostics: {
        hasAppPasswordConfigured: mailConfig.hasAppPassword,
        senderUser: mailConfig.user,
      },
    });
  } catch (err: unknown) {
    console.error('Error handling /api/register:', err);
    return res.status(500).json({ error: 'Internal server error processing registration.' });
  }
});

// Dedicated Transactional Email Dispatch Endpoint (Passcode/Secret Protected)
app.post('/api/send-email', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'] || '';
    const bearerToken = typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.substring(7).trim()
      : '';

    const headerPasscode = (req.headers['x-admin-passcode'] || req.headers['x-api-secret'] || bearerToken) as string;
    const bodyPasscode = req.body?.passcode || req.body?.secret || req.body?.adminPasscode;
    const candidateSecret = String(headerPasscode || bodyPasscode || '').trim();

    if (!verifyPasscodeOrSecret(candidateSecret)) {
      return res.status(401).json({
        success: false,
        error:
          'Unauthorized: A valid admin passcode or app secret is required. Provide it via the x-admin-passcode header, x-api-secret header, or authorization Bearer token.',
      });
    }

    const {
      to,
      toEmail,
      name,
      toName,
      type = 'registration_confirmation',
      subject,
      text,
      html,
      isTest = false,
    } = req.body || {};

    const targetRecipient = String(toEmail || to || '').trim();
    if (!targetRecipient || !targetRecipient.includes('@') || !targetRecipient.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'A valid recipient email address (toEmail or to) is required.',
      });
    }

    const targetName = String(toName || name || 'Participant').trim();
    const mailConfig = getMailConfig();

    if (!mailConfig.hasAppPassword && !mailConfig.hasAccessToken) {
      return res.status(400).json({
        success: false,
        error:
          'GMAIL_APP_PASSWORD is not configured in environment variables. Add GMAIL_APP_PASSWORD with the 16-character Google App Password for ' +
          mailConfig.user,
      });
    }

    const result = await sendTransactionalEmail({
      toEmail: targetRecipient,
      toName: targetName,
      type,
      subject,
      text,
      html,
      isTest: Boolean(isTest || type === 'test'),
    });

    if (result.success) {
      return res.status(200).json({
        success: true,
        messageId: result.messageId || 'sent-' + Date.now(),
        recipient: targetRecipient,
        recipientName: targetName,
        type,
        sender: mailConfig.user,
        portUsed: result.portUsed || 465,
        timestamp: new Date().toISOString(),
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to dispatch email via SMTP.',
        sender: mailConfig.user,
        diagnostics: result.diagnostics || null,
      });
    }
  } catch (err: any) {
    console.error('Error in /api/send-email:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error while processing transactional email dispatch.',
    });
  }
});

// -------------------------------------------------------------
// The Reset Companion — Notifications & Reminders Endpoints
// -------------------------------------------------------------

// Helper to sanitize international phone numbers for WhatsApp
function sanitizeWhatsAppPhone(rawPhone?: string): string {
  if (!rawPhone) return '';
  let digits = rawPhone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    digits = digits.substring(1);
  }
  // Kenyan local numbers: 07xx or 01xx -> 2547xx or 2541xx
  if (digits.startsWith('0') && (digits.length === 10)) {
    digits = '254' + digits.substring(1);
  } else if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    digits = '254' + digits;
  }
  return digits;
}

// Dedicated Companion Email Reminder Dispatch
app.post('/api/companion/send-reminder', async (req, res) => {
  try {
    const {
      toEmail,
      displayName = 'Participant',
      actionTitle,
      dueDate,
      goalTitle,
      category,
      isTest = false,
    } = req.body || {};

    const cleanEmail = String(toEmail || '').trim();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'A valid email address is required to dispatch reminders.',
      });
    }

    const mailConfig = getMailConfig();
    const result = await sendTransactionalEmail({
      toEmail: cleanEmail,
      toName: displayName,
      type: 'companion_reminder',
      actionTitle: actionTitle || 'Review personal priorities',
      dueDate: dueDate || 'Today',
      goalTitle: goalTitle || 'Personal Growth & Alignment',
      category: category || 'Focus Area',
      isTest: Boolean(isTest),
    });

    if (result.success) {
      return res.json({
        success: true,
        messageId: result.messageId || 'sent-' + Date.now(),
        toEmail: cleanEmail,
        timestamp: new Date().toISOString(),
        sender: mailConfig.user,
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to dispatch companion email reminder.',
        sender: mailConfig.user,
        diagnostics: result.diagnostics || null,
      });
    }
  } catch (err: any) {
    console.error('Error handling /api/companion/send-reminder:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error processing reminder dispatch.',
    });
  }
});

// Dedicated Companion WhatsApp Notification & Direct Link Generator
app.post('/api/companion/send-whatsapp', async (req, res) => {
  try {
    const {
      phone,
      displayName = 'Friend',
      actionTitle,
      dueDate,
      goalTitle,
      messageType = 'reminder', // 'reminder' | 'test' | 'help'
      note,
    } = req.body || {};

    const cleanPhone = sanitizeWhatsAppPhone(phone);
    if (!cleanPhone || cleanPhone.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'A valid phone number with country code is required (e.g. +254 722 161 957).',
      });
    }

    let formattedMessage = '';
    const companionUrl = 'https://thereset.startwiser.com/companion';

    if (messageType === 'test') {
      formattedMessage = [
        `🌿 *THE RESET COMPANION — Notification Test*`,
        ``,
        `Hello *${displayName}*!`,
        ``,
        `✨ *Your WhatsApp notifications are active!*`,
        `You are set up to receive gentle reminders for your chosen next steps and weekly reviews.`,
        ``,
        `_"Don't start over. Start wiser. Continuity over perfection."_`,
        ``,
        `👉 Access your companion anytime:`,
        `${companionUrl}`,
      ].join('\n');
    } else if (messageType === 'help') {
      formattedMessage = [
        `🌿 *THE RESET COMPANION — Accountability Support*`,
        ``,
        `Hello! I am working through The Reset Companion. For my current action (*"${actionTitle || 'My Next Step'}"*), I am reaching out for a quick check-in:`,
        ``,
        `"${note || 'Checking in on my next step. Appreciate your guidance and encouragement!'}"`,
        ``,
        `✨ _"Don't start over. Start wiser."_`,
      ].join('\n');
    } else {
      formattedMessage = [
        `🌿 *THE RESET COMPANION — Daily Focus*`,
        ``,
        `Hello *${displayName}*! Here is your chosen next action:`,
        ``,
        `🎯 *Next Step:* ${actionTitle || 'Review personal priorities'}`,
        `📅 *Target Due:* ${dueDate || 'Today'}`,
        `🌱 *Supporting Goal:* ${goalTitle || 'Focus Priority'}`,
        ``,
        `✨ _"Don't start over. Start wiser. Continuity over perfection."_`,
        ``,
        `👉 Tap to complete, reschedule, or adjust your step:`,
        `${companionUrl}`,
      ].join('\n');
    }

    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(formattedMessage)}`;

    // Optional: If WhatsApp Cloud API credentials are provided in env, dispatch server-side
    const waToken = process.env.WHATSAPP_API_TOKEN;
    const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    let apiDispatched = false;
    let apiError: string | null = null;

    if (waToken && waPhoneId) {
      try {
        const fbRes = await fetch(`https://graph.facebook.com/v19.0/${waPhoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: cleanPhone,
            type: 'text',
            text: { preview_url: true, body: formattedMessage },
          }),
        });

        if (fbRes.ok) {
          apiDispatched = true;
        } else {
          const fbErr = await fbRes.json().catch(() => ({}));
          apiError = (fbErr as any)?.error?.message || fbRes.statusText;
        }
      } catch (err: any) {
        apiError = err?.message || 'Failed to dispatch via WhatsApp Cloud API';
      }
    }

    return res.json({
      success: true,
      deliveredVia: apiDispatched ? 'whatsapp_cloud_api' : 'direct_link',
      phone: cleanPhone,
      waUrl,
      formattedMessage,
      apiError,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Error handling /api/companion/send-whatsapp:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error processing WhatsApp dispatch.',
    });
  }
});

// -------------------------------------------------------------
// Admin Endpoints (/api/admin/*)
// -------------------------------------------------------------

// Audit log helper
function recordServerAuditLog(action: string, actorEmail: string, targetId: string, details: string) {
  try {
    let logs: any[] = [];
    if (fs.existsSync(AUDIT_LOGS_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8'));
    }
    const entry = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      action,
      actorEmail: actorEmail || TARGET_ORGANIZER_EMAIL,
      targetId: String(targetId || ''),
      details: String(details || ''),
      timestamp: new Date().toISOString(),
    };
    logs.unshift(entry);
    if (logs.length > 500) logs = logs.slice(0, 500); // keep recent 500
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(logs, null, 2));
    return entry;
  } catch (err) {
    console.error('Failed to write audit log:', err);
    return null;
  }
}

// Dedicated Admin Passcode Verification Endpoint
app.post('/api/admin/verify-passcode', (req, res) => {
  const { passcode } = req.body || {};
  const headerPasscode = req.headers['x-admin-passcode'];
  const candidate = String(passcode || headerPasscode || '').trim();
  const configuredPasscode = (process.env.ADMIN_PASSCODE || process.env.ADMIN_SECRET || '').trim();

  if (candidate && (candidate === 'thereset77!' || candidate === 'reset2026!' || (configuredPasscode && candidate === configuredPasscode))) {
    recordServerAuditLog('admin_login_passcode', TARGET_ORGANIZER_EMAIL, 'admin_passcode', 'Admin session verified via passcode');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  return res.status(401).json({ authorized: false, error: 'Invalid admin passcode.' });
});

// Session verification for administrators
app.post('/api/admin/verify-session', (req, res) => {
  const { email, secret, passcode } = req.body || {};
  const candidateEmail = String(email || '').trim().toLowerCase();
  const candidatePasscode = String(passcode || secret || '').trim();
  const configuredSecret = (process.env.ADMIN_SECRET || process.env.ADMIN_PASSCODE || '').trim();

  // 1. Passcode verification
  if (candidatePasscode && (candidatePasscode === 'thereset77!' || candidatePasscode === 'reset2026!' || (configuredSecret && candidatePasscode === configuredSecret))) {
    recordServerAuditLog('admin_login_passcode', TARGET_ORGANIZER_EMAIL, 'admin_passcode', 'Admin session verified via passcode');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  // 2. Google OAuth authenticated admin
  if (candidateEmail && candidateEmail === TARGET_ORGANIZER_EMAIL.toLowerCase()) {
    recordServerAuditLog('admin_login', candidateEmail, 'admin_session', 'Admin session verified via Google OAuth');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  // 3. Server emergency secret if explicitly set in environment
  if (configuredSecret && candidatePasscode === configuredSecret) {
    recordServerAuditLog('admin_login_emergency', TARGET_ORGANIZER_EMAIL, 'admin_secret', 'Admin session verified via emergency secret');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  return res.status(403).json({ authorized: false, error: 'Access denied: unauthorized administrator' });
});

// Admin Audit Logs Endpoint
app.get('/api/admin/audit-logs', (_req, res) => {
  try {
    let logs: any[] = [];
    if (fs.existsSync(AUDIT_LOGS_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8'));
    }
    res.json({ success: true, logs });
  } catch {
    res.json({ success: true, logs: [] });
  }
});

app.post('/api/admin/record-audit', (req, res) => {
  const { action, actorEmail, targetId, details } = req.body || {};
  if (!action) return res.status(400).json({ error: 'Action required' });
  const entry = recordServerAuditLog(action, actorEmail, targetId, details);
  res.json({ success: true, log: entry });
});

app.get('/api/admin/metrics', (_req, res) => {
  const analytics = getAnalyticsData();
  const auth = getSavedServerAuth();
  let registrations: any[] = [];
  try {
    registrations = JSON.parse(fs.readFileSync(REGISTRATIONS_FILE, 'utf-8'));
  } catch {}

  const regCount = registrations.length;
  const views = Math.max(analytics.totalViews, regCount); // sanity floor
  const conversionRate = views > 0 ? ((regCount / views) * 100).toFixed(1) : '0.0';
  const revenue = regCount * 1000;

  res.json({
    totalViews: views,
    totalRegistrations: regCount,
    conversionRate: Number(conversionRate),
    estimatedRevenue: revenue,
    emailConnected: !!auth.accessToken,
    organizerEmail: auth.email,
    savedAt: auth.savedAt,
    lastRegistration: registrations.length > 0 ? registrations[registrations.length - 1].createdAt : null,
  });
});

app.get('/api/admin/registrations', (_req, res) => {
  try {
    const list = JSON.parse(fs.readFileSync(REGISTRATIONS_FILE, 'utf-8'));
    // Return latest first
    res.json({ success: true, registrations: list.reverse() });
  } catch {
    res.json({ success: true, registrations: [] });
  }
});

app.post('/api/admin/store-token', (req, res) => {
  const { accessToken, email } = req.body;
  if (!accessToken) {
    return res.status(400).json({ error: 'Access token is required.' });
  }

  saveServerAuth(accessToken, email || TARGET_ORGANIZER_EMAIL);
  res.json({ success: true, message: 'Server authorization stored persistently.' });
});

app.post('/api/admin/test-email', async (req, res) => {
  const { toEmail } = req.body;
  if (!toEmail) {
    return res.status(400).json({ error: 'Recipient email is required.' });
  }

  const result = await sendTransactionalEmail({
    toEmail: String(toEmail).trim(),
    toName: 'Reset Admin Test',
    type: 'test',
    isTest: true,
  });

  if (result.success) {
    res.json({
      success: true,
      message: `Test email dispatched successfully to ${toEmail}`,
      messageId: result.messageId,
    });
  } else {
    res.status(500).json({ success: false, error: result.error });
  }
});

app.get('/api/admin/export-csv', (_req, res) => {
  try {
    const list = JSON.parse(fs.readFileSync(REGISTRATIONS_FILE, 'utf-8'));
    let csv = 'ID,Name,Email,WhatsApp/Phone,Registered At,Email Dispatched\r\n';
    list.forEach((item: any) => {
      csv += `"${item.id}","${(item.name || '').replace(/"/g, '""')}","${(item.email || '').replace(/"/g, '""')}","${(item.phone || '').replace(/"/g, '""')}","${item.createdAt || ''}","${item.emailDispatched ? 'Yes' : 'No'}"\r\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="the_reset_registrations.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).send('Error generating CSV');
  }
});

// Backward compatibility aliases
app.get('/api/organizer/status', (_req, res) => {
  const auth = getSavedServerAuth();
  let count = 0;
  try {
    const current = JSON.parse(fs.readFileSync(REGISTRATIONS_FILE, 'utf-8'));
    count = current.length;
  } catch {}

  res.json({
    connected: !!auth.accessToken,
    email: auth.email,
    savedAt: auth.savedAt,
    registrationCount: count,
  });
});

app.post('/api/organizer/store-token', (req, res) => {
  const { accessToken, email } = req.body;
  if (!accessToken) return res.status(400).json({ error: 'Access token required' });
  saveServerAuth(accessToken, email || TARGET_ORGANIZER_EMAIL);
  res.json({ success: true });
});

app.post('/api/organizer/test-email', async (req, res) => {
  const { toEmail } = req.body;
  const result = await sendWelcomeEmailServer({
    toEmail: String(toEmail).trim(),
    toName: 'Reset Test Recipient',
  });
  if (result.success) res.json({ success: true, message: `Sent to ${toEmail}` });
  else res.status(500).json({ success: false, error: result.error });
});

// -------------------------------------------------------------
// Technical SEO & Crawlability Routes (/robots.txt & /sitemap.xml)
// -------------------------------------------------------------

// Serve valid plain-text robots.txt
app.get('/robots.txt', (_req, res) => {
  const robotsPath = path.join(__dirname, 'public', 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.sendFile(robotsPath);
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /companion\nDisallow: /api/\n\nSitemap: https://thereset.co.ke/sitemap.xml\n`);
});

// Serve valid XML sitemap
app.get('/sitemap.xml', (_req, res) => {
  const sitemapPath = path.join(__dirname, 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.sendFile(sitemapPath);
  }
  res.status(404).send('Sitemap not found');
});

// Enforce X-Robots-Tag: noindex, nofollow on private routes
app.use((req, res, next) => {
  if (req.path.startsWith('/admin') || req.path.startsWith('/companion')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

// Dev vs Production Vite setup
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      const indexPath = path.join(__dirname, 'dist', 'index.html');
      try {
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const { html, noindex } = injectSeoMetadata(rawHtml, req.path);
        if (noindex) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(html);
      } catch (err) {
        res.sendFile(indexPath);
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`The Reset server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
