import fs from 'fs';
import nodemailer from 'nodemailer';

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';
const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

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

function buildWelcomeEmailContent(name: string) {
  const subject = 'Welcome to The Reset — Your 30-Day Guided Journey';

  const plainText = [
    `Dear ${name},`,
    ``,
    `Thank you for reserving your spot for The Reset — a guided 30-day experience to reflect on your year, gain clarity, realign priorities, and prepare for the year ahead.`,
    ``,
    `Key Experience Details:`,
    `• Starts: 15 November 2026`,
    `• Duration: 30 days`,
    `• Format: Virtual / Online`,
    `• Investment: KSh 1,000 (includes the participant workbook)`,
    ``,
    `Step 2: Complete Payment via M-Pesa to Confirm Your Spot`,
    `• Paybill: 542542`,
    `• Account Number: 02407742106150`,
    `• Amount: KSh 1,000`,
    ``,
    `Your spot is officially secured once your payment has been verified.`,
    `Please forward your M-Pesa transaction confirmation or reach out on WhatsApp at +254 722 161 957.`,
    ``,
    `"Don't start over. Start wiser."`,
    ``,
    `Warm regards,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 24px 16px; background-color: #FAF8F5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #151817; line-height: 1.6;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #E7E5E4; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <div style="background-color: #1B3629; padding: 32px 24px; text-align: center; color: #ffffff;">
      <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #A3E635; display: block; margin-bottom: 6px;">The Reset</span>
      <h1 style="margin: 0; font-size: 24px; font-weight: 700; font-family: Georgia, serif;">Turn the year you've lived into the vision you need.</h1>
    </div>
    <div style="padding: 32px 24px;">
      <p style="font-size: 16px; margin-top: 0; margin-bottom: 16px; font-weight: 600;">Dear ${name},</p>
      <p style="font-size: 14px; color: #44403C; margin-bottom: 24px;">
        Thank you for reserving your spot for <strong>The Reset</strong>. This 30-day guided experience will give you the structure to reflect with honesty and step into 2027 with clarity.
      </p>
      <div style="background-color: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin-top: 0; margin-bottom: 10px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #166534; font-weight: 700;">Step 2: Complete Payment via M-Pesa</h3>
        <div style="background-color: #ffffff; border-radius: 8px; padding: 14px; border: 1px solid #BBF7D0; font-family: monospace; font-size: 14px;">
          <div style="margin-bottom: 6px;"><strong>Paybill:</strong> <span style="font-size: 16px; color: #166534; font-weight: 700;">542542</span></div>
          <div style="margin-bottom: 6px;"><strong>Account No:</strong> <span style="font-size: 16px; color: #166534; font-weight: 700;">02407742106150</span></div>
          <div><strong>Amount:</strong> <span style="font-size: 16px; color: #166534; font-weight: 700;">KSh 1,000</span></div>
        </div>
      </div>
      <p style="font-size: 13px; color: #57534E; margin-bottom: 24px;">
        Forward your M-Pesa confirmation SMS to WhatsApp at <a href="https://wa.me/254722161957" style="color: #166534; font-weight: 700;">+254 722 161 957</a> to receive your workbook access.
      </p>
      <div style="border-top: 1px solid #E7E5E4; padding-top: 20px; font-size: 13px; color: #78716C;">
        <p style="margin: 0 0 4px 0; font-style: italic; color: #1B3629; font-weight: 600;">"Don't start over. Start wiser."</p>
        <p style="margin: 0;">Warm regards,<br><strong>The Reset Team</strong><br>thereset.startwiser@gmail.com</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

  return { subject, plainText, html };
}

async function dispatchEmailDirect(toEmail: string, toName: string) {
  const config = getMailConfig();
  if (!config.hasAppPassword) {
    return { success: false, error: 'GMAIL_APP_PASSWORD not configured' };
  }

  const { subject, plainText, html } = buildWelcomeEmailContent(toName);

  // Try Port 465 SSL first
  try {
    const t465 = createPort465Transporter(config.user, config.appPassword);
    const info = await t465.sendMail({
      from: `"The Reset" <${config.user}>`,
      to: toEmail,
      subject,
      text: plainText,
      html,
    });
    return { success: true, messageId: info.messageId, portUsed: 465 };
  } catch (err465: any) {
    console.warn('Port 465 attempt failed in register, trying Port 587:', err465?.message);
    try {
      const t587 = createPort587Transporter(config.user, config.appPassword);
      const info = await t587.sendMail({
        from: `"The Reset" <${config.user}>`,
        to: toEmail,
        subject,
        text: plainText,
        html,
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

function saveRegistrationToTmp(record: any) {
  try {
    const list = getStoredRegistrations();
    list.push(record);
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
 * ZERO relative imports - avoids ERR_MODULE_NOT_FOUND in Vercel ESM runtime.
 */
export default async function handler(req: any, res: any) {
  try {
    // 1. CORS Preflight
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
      );
      if (typeof res.status === 'function') {
        return res.status(200).end();
      }
      res.statusCode = 200;
      return res.end();
    }

    if (req.method !== 'POST') {
      return sendJsonResponse(res, 405, { success: false, error: 'Method not allowed' });
    }

    // 2. Safe Body Extraction
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    body = body || {};

    const { name, email, phone } = body;

    if (!name || !email || !phone) {
      return sendJsonResponse(res, 400, {
        success: false,
        error: 'Name, email, and phone are required.',
      });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedPhone = String(phone).trim();
    const timestamp = new Date().toISOString();
    const registrationId = 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    const mailConfig = getMailConfig();

    let emailSent = false;
    let emailMessageId: string | null = null;
    let emailError: string | null = null;
    let portUsed: number | null = null;

    try {
      const emailResult = await dispatchEmailDirect(trimmedEmail, trimmedName);
      emailSent = Boolean(emailResult.success);
      emailMessageId = emailResult.messageId || null;
      emailError = emailResult.error || null;
      portUsed = emailResult.portUsed || null;
    } catch (sendErr: any) {
      console.error('Email dispatch threw in register:', sendErr);
      emailError = sendErr?.message || 'SMTP delivery failed';
    }

    // Persist registration in /tmp
    const record = {
      id: registrationId,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      createdAt: timestamp,
      emailDispatched: emailSent,
    };
    saveRegistrationToTmp(record);

    return sendJsonResponse(res, 200, {
      success: true,
      registrationId,
      emailSent,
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
