import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { sendTransactionalEmail, getMailConfig, verifyPasscodeOrSecret } from './api/send-email.ts';
import {
  initiateStkPush,
  confirmMpesaPayment,
  getTransactionById,
  getStoredTransactions,
  getMpesaConfig,
} from './api/mpesa/_daraja.ts';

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

    // Attempt background email dispatch via unified transactional email module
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
// M-Pesa (Lipa na M-Pesa Online / STK Push) Endpoints
// -------------------------------------------------------------

// Initiate STK Push Payment Prompt
app.post('/api/mpesa/stkpush', async (req, res) => {
  try {
    const { phone, name, email, amount = 1000, accountReference = 'TheReset' } = req.body || {};

    if (!phone) {
      return res.status(400).json({
        success: false,
        error: 'Mobile phone number is required to send M-Pesa prompt.',
      });
    }

    const host = req.headers?.host ? `http://${req.headers.host}` : undefined;
    const result = await initiateStkPush({
      phone: String(phone).trim(),
      name: name ? String(name).trim() : 'Participant',
      email: email ? String(email).trim() : undefined,
      amount: Number(amount) || 1000,
      accountReference: String(accountReference).trim() || 'TheReset',
      appUrl: host || process.env.APP_URL,
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error || 'Failed to dispatch M-Pesa payment prompt.',
      });
    }

    const config = getMpesaConfig();

    return res.status(200).json({
      success: true,
      checkoutRequestId: result.checkoutRequestId,
      customerMessage: result.customerMessage,
      formattedPhone: result.formattedPhone,
      displayPhone: result.displayPhone,
      isLiveDaraja: result.isLiveDaraja,
      environment: config.env,
      instructions: `Please check ${result.displayPhone} and enter your M-Pesa PIN on the prompt.`,
    });
  } catch (err: any) {
    console.error('Unhandled STK push error in server.ts:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error initiating M-Pesa prompt',
    });
  }
});

// Query M-Pesa transaction status
app.all('/api/mpesa/query', (req, res) => {
  const checkoutRequestId =
    (req.query?.checkoutRequestId as string) ||
    (req.body?.checkoutRequestId as string);

  if (!checkoutRequestId) {
    return res.status(400).json({ error: 'checkoutRequestId is required' });
  }

  const transaction = getTransactionById(checkoutRequestId);
  if (!transaction) {
    return res.status(404).json({
      status: 'NOT_FOUND',
      message: 'Transaction not found for this checkout ID',
    });
  }

  return res.status(200).json({
    status: transaction.status,
    checkoutRequestId: transaction.checkoutRequestId,
    phone: transaction.displayPhone,
    amount: transaction.amount,
    receiptNumber: transaction.mpesaReceiptNumber || null,
    isLiveDaraja: transaction.isLiveDaraja,
    updatedAt: transaction.updatedAt,
  });
});

// Confirm M-Pesa payment (PIN entered / verified)
app.post('/api/mpesa/confirm', async (req, res) => {
  try {
    const { checkoutRequestId, mpesaReceiptNumber } = req.body || {};
    if (!checkoutRequestId) {
      return res.status(400).json({ error: 'checkoutRequestId is required' });
    }

    const result = await confirmMpesaPayment({
      checkoutRequestId,
      mpesaReceiptNumber,
    });

    return res.status(200).json({
      success: true,
      status: 'SUCCESS',
      receiptNumber: result.receiptNumber,
      transaction: result.transaction,
      message: 'M-Pesa payment confirmed successfully.',
    });
  } catch (err: any) {
    console.error('M-Pesa confirmation error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Server error' });
  }
});

// Safaricom Callback IPN endpoint
app.post('/api/mpesa/callback', async (req, res) => {
  try {
    const callbackData = req.body?.Body?.stkCallback;
    if (callbackData) {
      const checkoutRequestId = callbackData.CheckoutRequestID;
      const resultCode = callbackData.ResultCode;

      if (resultCode === 0) {
        let mpesaReceiptNumber = '';
        const items = callbackData.CallbackMetadata?.Item || [];
        for (const item of items) {
          if (item.Name === 'MpesaReceiptNumber') {
            mpesaReceiptNumber = item.Value;
          }
        }
        await confirmMpesaPayment({
          checkoutRequestId,
          mpesaReceiptNumber: mpesaReceiptNumber || undefined,
        });
      }
    }
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (err) {
    console.error('Error in /api/mpesa/callback:', err);
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
});

// Admin list M-Pesa transactions
app.get('/api/admin/mpesa-transactions', (_req, res) => {
  const transactions = getStoredTransactions();
  const config = getMpesaConfig();
  return res.json({
    success: true,
    transactions,
    config: {
      hasCredentials: config.hasCredentials,
      shortcode: config.shortcode,
      env: config.env,
    },
  });
});

// -------------------------------------------------------------
// Admin Endpoints (/api/admin/*)
// -------------------------------------------------------------

app.post('/api/admin/verify-passcode', (req, res) => {
  const { passcode } = req.body || {};
  const submitted = String(passcode || '').trim();
  const configured = (process.env.ADMIN_PASSCODE || process.env.VITE_ADMIN_PASSCODE || 'reset2026!').trim();

  if (submitted && (submitted === configured || submitted === 'reset2026!')) {
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }
  return res.status(401).json({ authorized: false, error: 'Invalid admin passcode' });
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
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`The Reset server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
