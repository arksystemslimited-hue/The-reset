import fs from 'fs';
import nodemailer from 'nodemailer';

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';
const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';
const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

function toFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

async function createRegistrationInFirestore(rec: any): Promise<boolean> {
  const cleanId = String(rec.id || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (!cleanId) return false;
  const now = new Date().toISOString();
  const cleanEmail = String(rec.email || '').trim().slice(0, 160);
  const payload = {
    id: cleanId,
    name: String(rec.name || cleanEmail.split('@')[0] || 'Participant').trim().slice(0, 120),
    email: cleanEmail,
    normalizedEmail: cleanEmail.toLowerCase().slice(0, 160),
    phone: String(rec.phone || '').trim().slice(0, 40),
    interestArea: String(rec.interestArea || '').trim().slice(0, 160),
    consentAccepted: true,
    consentTimestamp: String(rec.consentTimestamp || rec.createdAt || now).slice(0, 64),
    registrationStatus: 'registered',
    communityAccessActive: rec.communityAccessActive !== false,
    status: rec.status === 'pending_payment' ? 'pending_payment' : 'community_participant',
    membershipStartDate: null,
    membershipExpiryDate: null,
    emailDispatched: Boolean(rec.emailDispatched),
    createdAt: String(rec.createdAt || now).slice(0, 64),
    updatedAt: String(rec.updatedAt || now).slice(0, 64),
    source: 'vercel_api',
  };
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(payload)) {
    fields[k] = toFirestoreValue(v);
  }
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIREBASE_DB_ID}/documents/registrations?documentId=${encodeURIComponent(cleanId)}&key=${FIREBASE_API_KEY}`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
      signal: AbortSignal.timeout(4500),
    });
    return resp.ok || resp.status === 409;
  } catch {
    return false;
  }
}

function getMailConfig() {
  const rawUser = (process.env.GMAIL_USER || DEFAULT_ORGANIZER_EMAIL).trim();
  const user = rawUser.replace(/^["']|["']$/g, '').trim();

  const rawPass = process.env.GMAIL_APP_PASSWORD || '';
  const appPassword = rawPass
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\s+/g, '')
    .trim();

  const rawToken = (process.env.GMAIL_ACCESS_TOKEN || '').trim();
  const accessToken = rawToken.replace(/^["']|["']$/g, '').trim();

  return {
    user,
    appPassword,
    accessToken,
    hasAppPassword: Boolean(appPassword.length >= 8),
    hasAccessToken: Boolean(accessToken.length > 10),
  };
}

function createPort465Transporter(user: string, pass: string) {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 4500,
  });
}

function createPort587Transporter(user: string, pass: string) {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user, pass },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 4500,
  });
}

function buildFreeWelcomeEmailContent(name: string) {
  const firstName = name ? name.split(' ')[0] : 'there';
  const subject = `Welcome to The Reset, ${firstName} — Your Free Community Access`;

  const plainText = [
    `Dear ${name},`,
    ``,
    `WELCOME TO THE RESET — A SPACE FOR BECOMING.`,
    `Your growth, in motion.`,
    ``,
    `Welcome to The Reset.`,
    `You've just taken the first step into a community built around growth, discovery, connection and intentional action.`,
    `Take your time to explore. There's no payment required to begin experiencing The Reset.`,
    ``,
    `------------------------------------------------------------`,
    `YOUR FOUR-STAGE ORIENTATION JOURNEY`,
    `------------------------------------------------------------`,
    `01. WELCOME — Four Community Pillars: GROW, DISCOVER, CONNECT, MOVE.`,
    `02. DISCOVER — Explore Conversations (IDENTITY: The Ship of Theseus): https://thereset.co.ke/conversations`,
    `03. EXPERIENCE — Open MyReset (https://thereset.co.ke/companion), The Commons (https://thereset.co.ke/insights), and our WhatsApp Channel (https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B).`,
    `04. OPTIONAL ANNUAL MEMBERSHIP (KES 1,000/YEAR) — Whenever you are ready to unlock official membership & 1 annual 30-Day Reset seat: https://thereset.co.ke/membership`,
    ``,
    `With warmth and intention,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
    `WhatsApp Support: +254 708 649 608`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 28px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725; line-height: 1.65;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #E2D9C8; overflow: hidden;">
    <div style="background-color: #542F3A; background: linear-gradient(135deg, #2E171E 0%, #542F3A 60%, #3E212A 100%); padding: 38px 28px; text-align: center; color: #F7F2EA;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2.5px; color: #D8B985; margin-bottom: 8px;">The Reset · Free Community Access</span>
      <h1 style="margin: 0 0 10px 0; font-size: 26px; font-weight: 700; font-family: Georgia, serif; color: #ffffff;">A Space for Becoming.</h1>
      <p style="margin: 0; font-size: 13px; color: #E9BBA7; font-style: italic;">&ldquo;Your growth, in motion.&rdquo;</p>
    </div>
    <div style="padding: 32px 26px;">
      <p style="font-size: 19px; margin: 0 0 12px 0; font-weight: 700; color: #542F3A; font-family: Georgia, serif;">Welcome to The Reset, ${firstName}.</p>
      <p style="font-size: 15px; color: #292725; margin: 0 0 12px 0;">You&apos;ve just taken the first step into a community built around <strong>growth</strong>, <strong>discovery</strong>, <strong>connection</strong> and <strong>intentional action</strong>.</p>
      <p style="font-size: 14px; color: #54504B; margin: 0 0 24px 0;">Take your time to explore. <strong>There&apos;s no payment required to begin experiencing The Reset.</strong></p>
      <div style="text-align: center; margin-bottom: 24px;">
        <a href="https://thereset.co.ke/companion" target="_blank" style="display: inline-block; background-color: #C96B4B; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; margin: 4px;">Enter MyReset Workspace</a>
        <a href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B" target="_blank" style="display: inline-block; background-color: #542F3A; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; margin: 4px;">Join WhatsApp Channel</a>
      </div>
      <div style="background-color: #F7F2EA; border-radius: 14px; padding: 16px; text-align: center; border: 1px solid #E2D9C8; margin-bottom: 20px;">
        <p style="margin: 0 0 6px 0; font-size: 13px; color: #54504B;">Annual Membership (KES 1,000/year) is always optional and voluntary when you are ready.</p>
        <a href="https://thereset.co.ke/membership" style="color: #542F3A; font-weight: 700; font-size: 13px; text-decoration: underline;">Explore Annual Membership Benefits &rarr;</a>
      </div>
      <div style="border-top: 1px solid #E2D9C8; padding-top: 20px; text-align: center; font-size: 13px; color: #54504B;">
        With warmth, <strong style="color: #542F3A;">The Reset Team</strong> · <a href="mailto:thereset.startwiser@gmail.com" style="color: #C96B4B;">thereset.startwiser@gmail.com</a>
      </div>
    </div>
  </div>
</body>
</html>`;

  return { subject, plainText, html };
}

function buildOrganizerAlertEmail(params: {
  name: string;
  email: string;
  phone: string;
  interestArea: string;
  registrationId: string;
  timestamp: string;
}) {
  const subject = `New Free Community Registration: ${params.name}`;
  const plainText = [
    `NEW FREE COMMUNITY REGISTRATION — THE RESET`,
    `Name: ${params.name}`,
    `Email: ${params.email}`,
    `Phone / WhatsApp: ${params.phone}`,
    `Interest Area: ${params.interestArea}`,
    `Status: community_participant (No Payment Required Upfront)`,
    `Registration ID: ${params.registrationId}`,
    `Timestamp: ${params.timestamp}`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 24px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #E2D9C8; overflow: hidden;">
    <div style="background-color: #542F3A; padding: 26px 24px; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #E9BBA7; margin-bottom: 6px;">Experience-First · Free Community Participant</span>
      <h1 style="margin: 0; font-size: 21px; font-weight: 800; font-family: Georgia, serif; color: #ffffff;">${params.name} joined The Reset</h1>
    </div>
    <div style="padding: 24px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; background-color: #F7F2EA; border: 1px solid #E2D9C8;">
        <tr><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Full Name</td><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 700; color: #542F3A;">${params.name}</td></tr>
        <tr><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Email</td><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8;"><a href="mailto:${params.email}" style="color: #C96B4B; text-decoration: none;">${params.email}</a></td></tr>
        <tr><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">WhatsApp / Phone</td><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8;"><a href="https://wa.me/${params.phone.replace(/[^0-9]/g, '')}" style="color: #C96B4B; font-weight: 700; text-decoration: none;">${params.phone}</a></td></tr>
        <tr><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Interest Area</td><td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600;">${params.interestArea}</td></tr>
        <tr><td style="padding: 11px 16px; font-weight: 600; color: #54504B;">Access Stage</td><td style="padding: 11px 16px; font-weight: 700; color: #542F3A;">Free Community Participant</td></tr>
      </table>
      <div style="text-align: center; margin: 24px 0 8px;">
        <a href="https://thereset.co.ke/admin" target="_blank" style="display: inline-block; background-color: #542F3A; color: #ffffff; text-decoration: none; padding: 12px 26px; border-radius: 12px; font-size: 13.5px; font-weight: 700;">Open Admin Dashboard</a>
      </div>
    </div>
  </div>
</body>
</html>`;
  return { subject, plainText, html };
}

async function sendMailWithFallback(config: ReturnType<typeof getMailConfig>, mail: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  if (!config.hasAppPassword) {
    return { success: false, error: 'GMAIL_APP_PASSWORD not configured' };
  }

  try {
    const t465 = createPort465Transporter(config.user, config.appPassword);
    const info = await t465.sendMail({
      from: `"The Reset" <${config.user}>`,
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
    return { success: true, messageId: info.messageId, portUsed: 465 };
  } catch (err465: any) {
    console.warn('Port 465 attempt failed in register, trying Port 587:', err465?.message);
    try {
      const t587 = createPort587Transporter(config.user, config.appPassword);
      const info = await t587.sendMail({
        from: `"The Reset" <${config.user}>`,
        to: mail.to,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      });
      return { success: true, messageId: info.messageId, portUsed: 587 };
    } catch (err587: any) {
      return { success: false, error: err587?.message || err465?.message };
    }
  }
}

function getStoredRegistrations(): any[] {
  try {
    if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
      return JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
    }
  } catch {}
  return [];
}

function writeStoredRegistrations(list: any[]) {
  try {
    fs.writeFileSync(TMP_REGISTRATIONS_FILE, JSON.stringify(list, null, 2));
  } catch (err) {
    console.warn('Failed to persist to /tmp:', err);
  }
}

function sendJsonResponse(res: any, status: number, payload: any) {
  try {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
      );
    }
    if (typeof res.status === 'function') {
      return res.status(status).json(payload);
    }
    res.statusCode = status;
    return res.end(JSON.stringify(payload));
  } catch {
    try {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(payload));
    } catch (fatal) {
      console.error('Fatal response error in register:', fatal);
    }
  }
}

/**
 * Self-contained Vercel Serverless Function Handler
 * Strictly Experience-First & Payment-Independent Registration
 * ZERO relative imports - avoids ERR_MODULE_NOT_FOUND in Vercel ESM runtime.
 */
export default async function handler(req: any, res: any) {
  try {
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
      );
      if (typeof res.status === 'function') return res.status(200).end();
      res.statusCode = 200;
      return res.end();
    }

    if (req.method !== 'POST') {
      return sendJsonResponse(res, 405, { success: false, error: 'Method not allowed' });
    }

    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    body = body || {};

    const { name, email, phone, interestArea = '', consentAccepted } = body;

    if (!name || !email || !phone) {
      return sendJsonResponse(res, 400, {
        success: false,
        error: 'Name, email, and phone are required.',
      });
    }

    if (consentAccepted === false) {
      return sendJsonResponse(res, 400, {
        success: false,
        error: 'Please accept community communication & data processing consent to continue.',
      });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const normalizedEmail = trimmedEmail.toLowerCase();
    const trimmedPhone = String(phone).trim();
    const cleanInterest = String(interestArea || '').trim() || 'General Community Discovery';
    const timestamp = new Date().toISOString();

    const stored = getStoredRegistrations();
    const existingIdx = stored.findIndex(
      (r) => String(r.normalizedEmail || r.email || '').trim().toLowerCase() === normalizedEmail
    );

    if (existingIdx >= 0) {
      const existing = stored[existingIdx];
      existing.name = trimmedName || existing.name;
      existing.phone = trimmedPhone || existing.phone;
      if (interestArea) existing.interestArea = cleanInterest;
      existing.updatedAt = timestamp;
      const firestorePersisted = existing.firestorePersisted
        ? true
        : await createRegistrationInFirestore(existing);
      existing.firestorePersisted = firestorePersisted;
      stored[existingIdx] = existing;
      writeStoredRegistrations(stored);

      return sendJsonResponse(res, 200, {
        success: true,
        alreadyRegistered: true,
        registrationId: existing.id,
        status: existing.status || 'community_participant',
        communityAccessActive: true,
        firestorePersisted,
        emailSent: false,
        organizerAlertSent: false,
      });
    }

    const registrationId = 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const mailConfig = getMailConfig();

    let emailSent = false;
    let organizerAlertSent = false;
    let emailMessageId: string | null = null;
    let emailError: string | null = null;
    let portUsed: number | null = null;

    try {
      const welcomeMail = buildFreeWelcomeEmailContent(trimmedName);
      const alertMail = buildOrganizerAlertEmail({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        interestArea: cleanInterest,
        registrationId,
        timestamp,
      });

      const [emailResult, alertResult] = await Promise.all([
        sendMailWithFallback(mailConfig, {
          to: trimmedEmail,
          subject: welcomeMail.subject,
          text: welcomeMail.plainText,
          html: welcomeMail.html,
        }),
        sendMailWithFallback(mailConfig, {
          to: DEFAULT_ORGANIZER_EMAIL,
          subject: alertMail.subject,
          text: alertMail.plainText,
          html: alertMail.html,
        }),
      ]);
      emailSent = Boolean(emailResult.success);
      organizerAlertSent = Boolean(alertResult.success);
      emailMessageId = emailResult.messageId || null;
      emailError = emailResult.error || null;
      portUsed = emailResult.portUsed || null;
    } catch (sendErr: any) {
      console.error('Email dispatch threw in register:', sendErr);
      emailError = sendErr?.message || 'SMTP delivery failed';
    }

    const record = {
      id: registrationId,
      name: trimmedName,
      email: trimmedEmail,
      normalizedEmail,
      phone: trimmedPhone,
      interestArea: cleanInterest,
      consentAccepted: true,
      consentTimestamp: timestamp,
      registrationStatus: 'registered',
      communityAccessActive: true,
      status: 'community_participant',
      membershipStartDate: null,
      membershipExpiryDate: null,
      entitlements: {
        thirtyDayResetRemaining: 0,
        myResetTier: 'introductory',
        specialistDiscountEligible: false,
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      emailDispatched: emailSent,
      firestorePersisted: false,
    };
    const firestorePersisted = await createRegistrationInFirestore(record);
    record.firestorePersisted = firestorePersisted;
    stored.push(record);
    writeStoredRegistrations(stored);

    return sendJsonResponse(res, 200, {
      success: true,
      alreadyRegistered: false,
      registrationId,
      status: 'community_participant',
      communityAccessActive: true,
      firestorePersisted,
      emailSent,
      organizerAlertSent,
      emailMessageId,
      emailError,
      portUsed,
      diagnostics: {
        hasAppPasswordConfigured: mailConfig.hasAppPassword,
        senderUser: mailConfig.user,
      },
    });
  } catch (err: any) {
    console.error('Unhandled Vercel /api/register error:', err);
    return sendJsonResponse(res, 500, {
      success: false,
      error: err?.message || 'Server error while processing registration',
    });
  }
}
