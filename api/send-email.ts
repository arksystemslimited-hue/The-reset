import {
  sendTransactionalEmail,
  getMailConfig,
  verifyPasscodeOrSecret,
  SendEmailPayload,
} from './_mail';

export default async function handler(req: any, res: any) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, x-admin-passcode, x-api-secret'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed. Use POST to dispatch emails.',
    });
  }

  // 1. Authenticate Request
  // Extract authorization token from headers or request body
  const authHeader = req.headers['authorization'] || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.substring(7).trim()
    : '';

  const headerPasscode = req.headers['x-admin-passcode'] || req.headers['x-api-secret'] || bearerToken;
  const bodyPasscode = req.body?.passcode || req.body?.secret || req.body?.adminPasscode;
  const candidateSecret = headerPasscode || bodyPasscode;

  if (!verifyPasscodeOrSecret(candidateSecret)) {
    return res.status(401).json({
      success: false,
      error:
        'Unauthorized: A valid admin passcode or app secret is required. Provide it via the x-admin-passcode header, x-api-secret header, or authorization Bearer token.',
    });
  }

  try {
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

    const result = await sendTransactionalEmail(payload);

    if (result.success) {
      return res.status(200).json({
        success: true,
        messageId: result.messageId || 'sent-' + Date.now(),
        recipient: targetRecipient,
        recipientName: targetName,
        type,
        sender: mailConfig.user,
        timestamp: new Date().toISOString(),
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to dispatch email via SMTP.',
        sender: mailConfig.user,
      });
    }
  } catch (err: any) {
    console.error('Error in /api/send-email:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error while processing transactional email dispatch.',
    });
  }
}
