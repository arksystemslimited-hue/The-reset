import {
  sendTransactionalEmail,
  getMailConfig,
  verifyPasscodeOrSecret,
  SendEmailPayload,
} from './_mail';

/**
 * Universal JSON response sender that guarantees valid JSON output across
 * Vercel Serverless Functions, Express, and standard Node.js http.ServerResponse.
 */
function sendJsonResponse(res: any, status: number, payload: any) {
  try {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-passcode, x-api-secret'
      );
    }

    if (typeof res.status === 'function') {
      return res.status(status).json(payload);
    }

    res.statusCode = status;
    return res.end(JSON.stringify(payload));
  } catch (headerErr) {
    try {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(payload));
    } catch (fatalErr) {
      console.error('Fatal failure sending JSON response:', fatalErr);
    }
  }
}

export default async function handler(req: any, res: any) {
  // Global try-catch wrapped around the ENTIRE handler execution
  try {
    // 1. CORS Preflight
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-passcode, x-api-secret'
      );
      if (typeof res.status === 'function') {
        return res.status(200).end();
      }
      res.statusCode = 200;
      return res.end();
    }

    // 2. Enforce POST
    if (req.method !== 'POST') {
      return sendJsonResponse(res, 405, {
        success: false,
        error: 'Method not allowed. Use POST to dispatch transactional emails.',
      });
    }

    // 3. Safe Body Extraction (handles stringified body in serverless)
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    body = body || {};

    // 4. Authenticate Request
    const headers = req.headers || {};
    const authHeader = String(headers['authorization'] || '');
    const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.substring(7).trim()
      : '';

    const headerPasscode = String(
      headers['x-admin-passcode'] || headers['x-api-secret'] || bearerToken || ''
    ).trim();
    const bodyPasscode = String(body.passcode || body.secret || body.adminPasscode || '').trim();
    const candidateSecret = headerPasscode || bodyPasscode;

    if (!verifyPasscodeOrSecret(candidateSecret)) {
      return sendJsonResponse(res, 401, {
        success: false,
        error:
          'Unauthorized: A valid admin passcode or app secret is required. Provide it via the x-admin-passcode header, x-api-secret header, or authorization Bearer token.',
      });
    }

    // 5. Validate Recipient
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
    } = body;

    const targetRecipient = String(toEmail || to || '').trim();
    if (!targetRecipient || !targetRecipient.includes('@') || !targetRecipient.includes('.')) {
      return sendJsonResponse(res, 400, {
        success: false,
        error: 'A valid recipient email address (toEmail or to) is required.',
      });
    }

    const targetName = String(toName || name || 'Participant').trim();
    const mailConfig = getMailConfig();

    if (!mailConfig.hasAppPassword && !mailConfig.hasAccessToken) {
      return sendJsonResponse(res, 400, {
        success: false,
        error:
          'GMAIL_APP_PASSWORD is not configured in Vercel environment variables. Go to Vercel Project Settings > Environment Variables, add GMAIL_APP_PASSWORD with the 16-character Google App Password for ' +
          mailConfig.user +
          ', then redeploy.',
      });
    }

    const payload: SendEmailPayload = {
      toEmail: targetRecipient,
      toName: targetName,
      type,
      subject,
      text,
      html,
      isTest: Boolean(isTest || type === 'test'),
    };

    // 6. Dispatch Email with dual-port fallback & timeout protection
    const result = await sendTransactionalEmail(payload);

    if (result.success) {
      return sendJsonResponse(res, 200, {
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
      return sendJsonResponse(res, 500, {
        success: false,
        error: result.error || 'Failed to dispatch email via SMTP.',
        sender: mailConfig.user,
        diagnostics: result.diagnostics || null,
      });
    }
  } catch (err: any) {
    console.error('Global try-catch intercepted error in /api/send-email:', err);
    return sendJsonResponse(res, 500, {
      success: false,
      error: err?.message || 'A server error occurred while processing email dispatch.',
    });
  }
}
