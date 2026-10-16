import { sendWelcomeEmailDirect, getMailConfig } from '../_mail';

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

    const result = await sendWelcomeEmailDirect({
      toEmail: recipient,
      toName: 'Reset Admin Test',
      isTest: true,
    });

    if (result.success) {
      return sendJsonResponse(res, 200, {
        success: true,
        message: `Test email dispatched successfully from ${config.user} to ${recipient}!`,
        messageId: result.messageId,
        portUsed: (result as any).portUsed,
      });
    } else {
      return sendJsonResponse(res, 500, {
        success: false,
        error: result.error || 'Failed to dispatch email from Gmail SMTP.',
        diagnostics: (result as any).diagnostics,
      });
    }
  } catch (err: any) {
    console.error('Unhandled error in /api/admin/test-email:', err);
    return sendJsonResponse(res, 500, {
      success: false,
      error: err?.message || 'Server error dispatching test email',
    });
  }
}
