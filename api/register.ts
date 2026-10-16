import fs from 'fs';
import {
  sendWelcomeEmailDirect,
  sendOrganizerNotificationDirect,
  getMailConfig,
} from './_mail';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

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

    // Check mail configuration
    const mailConfig = getMailConfig();

    // Send Welcome Email to participant with dual-port fallback & timeout protection
    let emailSent = false;
    let emailMessageId: string | null = null;
    let emailError: string | null = null;
    let portUsed: number | null = null;

    try {
      const emailResult = await sendWelcomeEmailDirect({
        toEmail: trimmedEmail,
        toName: trimmedName,
      });

      emailSent = Boolean(emailResult.success);
      emailMessageId = emailResult.messageId || null;
      emailError = emailResult.error || null;
      portUsed = (emailResult as any).portUsed || null;
    } catch (sendErr: any) {
      console.error('Email dispatch threw in register:', sendErr);
      emailError = sendErr?.message || 'SMTP delivery failed';
    }

    // Send instant alert to organizer inbox in background (non-blocking)
    if (emailSent || mailConfig.hasAppPassword) {
      sendOrganizerNotificationDirect({
        id: registrationId,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        timestamp,
      }).catch((err) => console.warn('Non-fatal organizer alert error:', err));
    }

    // Persist registration in /tmp for serverless runtime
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
