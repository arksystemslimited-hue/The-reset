import nodemailer from 'nodemailer';

export default async function handler(req: any, res: any) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, phone, token: clientToken } = req.body || {};

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedPhone = String(phone).trim();

    const senderEmail = process.env.GMAIL_USER || 'thereset.startwiser@gmail.com';
    const appPassword = process.env.GMAIL_APP_PASSWORD;
    const envToken = process.env.GMAIL_ACCESS_TOKEN;
    const activeToken = clientToken || envToken;

    const subject = 'Welcome to The Reset — Your 30-Day Guided Journey';
    const bodyText = [
      `Dear ${trimmedName},`,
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
      `${senderEmail}`,
    ].join('\r\n');

    let emailSent = false;
    let sendError: string | null = null;

    // Strategy A: If Gmail App Password is configured in Vercel environment
    if (appPassword) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: senderEmail,
            pass: appPassword.replace(/\s+/g, ''),
          },
        });

        await transporter.sendMail({
          from: `"The Reset" <${senderEmail}>`,
          to: trimmedEmail,
          subject,
          text: bodyText,
        });

        emailSent = true;
      } catch (smtpErr: any) {
        console.error('Vercel SMTP error:', smtpErr);
        sendError = smtpErr?.message || 'SMTP delivery failed';
      }
    }

    // Strategy B: If Google OAuth Token is available (from client or env)
    if (!emailSent && activeToken) {
      try {
        const rfc2822 = [
          `To: <${trimmedEmail}>`,
          `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
          `Content-Type: text/plain; charset=UTF-8`,
          `Content-Transfer-Encoding: 7bit`,
          ``,
          bodyText,
        ].join('\r\n');

        const base64UrlEmail = Buffer.from(rfc2822, 'utf-8')
          .toString('base64')
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, '');

        const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw: base64UrlEmail }),
        });

        if (response.ok) {
          emailSent = true;
        } else {
          const errData = await response.json().catch(() => ({}));
          sendError = (errData as any).error?.message || response.statusText;
        }
      } catch (apiErr: any) {
        console.error('Vercel Gmail API error:', apiErr);
        sendError = apiErr?.message || 'API delivery failed';
      }
    }

    return res.status(200).json({
      success: true,
      emailSent,
      error: sendError,
    });
  } catch (err: any) {
    console.error('Unhandled Vercel serverless error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Server error' });
  }
}
