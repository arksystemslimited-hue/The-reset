import { sendWelcomeEmailDirect, getMailConfig, verifyMailConnection } from '../_mail';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { toEmail } = req.body || {};
    const config = getMailConfig();

    if (!config.hasAppPassword && !config.hasAccessToken) {
      return res.status(400).json({
        success: false,
        error:
          'GMAIL_APP_PASSWORD is not configured in Vercel environment variables. Go to Vercel Project Settings > Environment Variables, add GMAIL_APP_PASSWORD with a 16-character Google App Password for thereset.startwiser@gmail.com, then redeploy.',
      });
    }

    const recipient = String(toEmail || config.user).trim();
    if (!recipient) {
      return res.status(400).json({ success: false, error: 'Recipient email is required.' });
    }

    const result = await sendWelcomeEmailDirect({
      toEmail: recipient,
      toName: 'Reset Admin Test',
      isTest: true,
    });

    if (result.success) {
      return res.status(200).json({
        success: true,
        message: `Test email dispatched successfully from ${config.user} to ${recipient}!`,
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to dispatch email from Gmail SMTP.',
      });
    }
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error dispatching test email',
    });
  }
}
