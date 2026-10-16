import nodemailer from 'nodemailer';

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';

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

function sendJsonResponse(res: any, status: number, payload: any) {
  try {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-passcode');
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
    } catch {}
  }
}

/**
 * Self-contained Test Email Handler
 * ZERO relative imports - avoids ERR_MODULE_NOT_FOUND in Vercel ESM runtime.
 */
export default async function handler(req: any, res: any) {
  try {
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-passcode');
      if (typeof res.status === 'function') {
        return res.status(200).end();
      }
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

    const { toEmail } = body;
    const config = getMailConfig();

    if (!config.hasAppPassword && !config.hasAccessToken) {
      return sendJsonResponse(res, 400, {
        success: false,
        error:
          'GMAIL_APP_PASSWORD is not configured in Vercel environment variables. Go to Vercel Project Settings > Environment Variables, add GMAIL_APP_PASSWORD with a 16-character Google App Password for ' +
          config.user +
          ', then redeploy.',
      });
    }

    const recipient = String(toEmail || config.user).trim();
    if (!recipient || !recipient.includes('@')) {
      return sendJsonResponse(res, 400, {
        success: false,
        error: 'A valid recipient email address is required.',
      });
    }

    // Try Port 465 SSL, fallback Port 587 STARTTLS
    const subject = 'Test Welcome Email — The Reset (30-Day Guided Journey)';
    const text = `This is a test transactional email from The Reset system to verify Gmail SMTP delivery on ${new Date().toISOString()}.`;

    let info: any = null;
    let portUsed = 465;

    try {
      const t465 = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: config.user, pass: config.appPassword },
        connectionTimeout: 4000,
        greetingTimeout: 4000,
        socketTimeout: 4500,
      });
      info = await t465.sendMail({
        from: `"The Reset" <${config.user}>`,
        to: recipient,
        subject,
        text,
      });
    } catch (err465: any) {
      console.warn('Port 465 failed in test-email, trying Port 587:', err465?.message);
      try {
        const t587 = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          requireTLS: true,
          auth: { user: config.user, pass: config.appPassword },
          connectionTimeout: 4000,
          greetingTimeout: 4000,
          socketTimeout: 4500,
        });
        info = await t587.sendMail({
          from: `"The Reset" <${config.user}>`,
          to: recipient,
          subject,
          text,
        });
        portUsed = 587;
      } catch (err587: any) {
        return sendJsonResponse(res, 500, {
          success: false,
          error: `SMTP dispatch failed on both Port 465 (${err465?.message}) and Port 587 (${err587?.message})`,
        });
      }
    }

    return sendJsonResponse(res, 200, {
      success: true,
      message: `Test email dispatched successfully via Port ${portUsed} from ${config.user} to ${recipient}!`,
      messageId: info?.messageId,
      portUsed,
    });
  } catch (err: any) {
    console.error('Unhandled error in /api/admin/test-email:', err);
    return sendJsonResponse(res, 500, {
      success: false,
      error: err?.message || 'Server error dispatching test email',
    });
  }
}
