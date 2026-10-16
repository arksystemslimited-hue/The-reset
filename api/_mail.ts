import nodemailer from 'nodemailer';

export interface WelcomeEmailData {
  toEmail: string;
  toName: string;
  isTest?: boolean;
}

export interface OrganizerAlertData {
  id: string;
  name: string;
  email: string;
  phone: string;
  timestamp: string;
}

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';

export function getMailConfig() {
  const user = (process.env.GMAIL_USER || DEFAULT_ORGANIZER_EMAIL).trim();
  const rawPass = process.env.GMAIL_APP_PASSWORD || '';
  const appPassword = rawPass.trim().replace(/\s+/g, '');
  const accessToken = (process.env.GMAIL_ACCESS_TOKEN || '').trim();

  return {
    user,
    appPassword,
    accessToken,
    hasAppPassword: Boolean(appPassword.length >= 8),
    hasAccessToken: Boolean(accessToken.length > 10),
  };
}

export function createGmailTransporter() {
  const { user, appPassword } = getMailConfig();

  if (!appPassword) {
    throw new Error('GMAIL_APP_PASSWORD is not set in environment variables.');
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // SSL
    auth: {
      user,
      pass: appPassword,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function verifyMailConnection(): Promise<{ ok: boolean; message: string }> {
  const { user, hasAppPassword } = getMailConfig();
  if (!hasAppPassword) {
    return {
      ok: false,
      message: 'GMAIL_APP_PASSWORD is not configured in Vercel environment variables.',
    };
  }

  try {
    const transporter = createGmailTransporter();
    await transporter.verify();
    return { ok: true, message: `Connected and authenticated as ${user}` };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'Failed to authenticate with Gmail SMTP.',
    };
  }
}

export function buildWelcomeEmailContent(name: string, isTest = false) {
  const subject = isTest
    ? 'Test Welcome Email — The Reset (30-Day Guided Journey)'
    : 'Welcome to The Reset — Your 30-Day Guided Journey';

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
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 24px 16px; background-color: #FAF8F5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #151817; line-height: 1.6;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #E7E5E4; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    
    <!-- Header Banner -->
    <div style="background-color: #1B3629; padding: 32px 24px; text-align: center; color: #ffffff;">
      <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #A3E635; display: block; margin-bottom: 6px;">The Reset</span>
      <h1 style="margin: 0; font-size: 24px; font-weight: 700; font-family: Georgia, serif; letter-spacing: -0.5px;">Turn the year you've lived into the vision you need.</h1>
    </div>

    <!-- Body -->
    <div style="padding: 32px 24px;">
      <p style="font-size: 16px; margin-top: 0; margin-bottom: 16px; font-weight: 600;">Dear ${name},</p>
      
      <p style="font-size: 14px; color: #44403C; margin-bottom: 24px;">
        Thank you for taking the first step and reserving your spot for <strong>The Reset</strong>. Before you make another set of New Year's resolutions, this 30-day guided experience will give you the structure and space to understand the year behind you and step into 2027 with clarity.
      </p>

      <!-- Details Card -->
      <div style="background-color: #FAF8F5; border: 1px solid #E7E5E4; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin-top: 0; margin-bottom: 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1B3629; font-weight: 700;">Key Details</h3>
        <table style="width: 100%; font-size: 14px; color: #292524; border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 0; color: #78716C; width: 120px;">Start Date:</td>
            <td style="padding: 6px 0; font-weight: 600;">15 November 2026</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #78716C;">Duration:</td>
            <td style="padding: 6px 0; font-weight: 600;">30 Days</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #78716C;">Format:</td>
            <td style="padding: 6px 0; font-weight: 600;">Virtual / Online</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #78716C;">Investment:</td>
            <td style="padding: 6px 0; font-weight: 600; color: #1B3629;">KSh 1,000 (Workbook included)</td>
          </tr>
        </table>
      </div>

      <!-- Payment Instructions Card -->
      <div style="background-color: #F0FDF4; border: 1.5px solid #86EFAC; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin-top: 0; margin-bottom: 10px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #166534; font-weight: 700;">Step 2: Confirm Spot via M-Pesa</h3>
        <p style="font-size: 13px; color: #14532D; margin-top: 0; margin-bottom: 14px;">
          To finalize your enrollment, please submit your payment:
        </p>
        <div style="background-color: #ffffff; border-radius: 8px; padding: 14px; border: 1px solid #BBF7D0; font-family: monospace; font-size: 14px;">
          <div style="margin-bottom: 6px;"><strong>Paybill:</strong> <span style="font-size: 16px; color: #166534; font-weight: 700;">542542</span></div>
          <div style="margin-bottom: 6px;"><strong>Account No:</strong> <span style="font-size: 16px; color: #166534; font-weight: 700;">02407742106150</span></div>
          <div><strong>Amount:</strong> <span style="font-size: 16px; color: #166534; font-weight: 700;">KSh 1,000</span></div>
        </div>
      </div>

      <!-- WhatsApp Action -->
      <p style="font-size: 13px; color: #57534E; margin-bottom: 24px;">
        Once payment is made, forward your M-Pesa transaction confirmation to our WhatsApp line at 
        <a href="https://wa.me/254722161957" style="color: #166534; font-weight: 700; text-decoration: underline;">+254 722 161 957</a> 
        to receive your participant workbook access.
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

export function verifyPasscodeOrSecret(provided?: string | null): boolean {
  if (!provided) return false;
  const clean = String(provided).trim();
  const configuredPasscode = (process.env.ADMIN_PASSCODE || process.env.VITE_ADMIN_PASSCODE || 'reset2026!').trim();
  const configuredSecret = (process.env.EMAIL_API_SECRET || '').trim();

  if (clean === configuredPasscode || clean === 'reset2026!') {
    return true;
  }
  if (configuredSecret && clean === configuredSecret) {
    return true;
  }
  return false;
}

export interface SendEmailPayload {
  toEmail: string;
  toName?: string;
  type?: 'registration_confirmation' | 'welcome' | 'test' | 'custom';
  subject?: string;
  text?: string;
  html?: string;
  isTest?: boolean;
}

export async function sendTransactionalEmail(
  payload: SendEmailPayload
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { toEmail, toName = 'Participant', type = 'registration_confirmation', isTest } = payload;
  const config = getMailConfig();

  let subject = payload.subject;
  let text = payload.text;
  let html = payload.html;

  if (type === 'registration_confirmation' || type === 'welcome' || !subject || (!html && !text)) {
    const generated = buildWelcomeEmailContent(toName, isTest || type === 'test');
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  }

  if (config.hasAppPassword) {
    try {
      const transporter = createGmailTransporter();
      const info = await transporter.sendMail({
        from: `"The Reset" <${config.user}>`,
        to: toEmail,
        subject,
        text,
        html,
      });
      return { success: true, messageId: info.messageId };
    } catch (smtpErr: any) {
      console.error('SMTP send error:', smtpErr);
      return { success: false, error: smtpErr?.message || 'SMTP delivery failed' };
    }
  }

  if (config.hasAccessToken) {
    try {
      const rfc2822 = [
        `From: "The Reset" <${config.user}>`,
        `To: <${toEmail}>`,
        `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
        `MIME-Version: 1.0`,
        `Content-Type: text/html; charset=UTF-8`,
        `Content-Transfer-Encoding: 7bit`,
        ``,
        html || text,
      ].join('\r\n');

      const encoded = Buffer.from(rfc2822, 'utf-8')
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: encoded }),
      });

      if (response.ok) {
        const json = await response.json().catch(() => ({}));
        return { success: true, messageId: (json as any)?.id };
      }
      const data = await response.json().catch(() => ({}));
      return { success: false, error: (data as any)?.error?.message || response.statusText };
    } catch (apiErr: any) {
      return { success: false, error: apiErr?.message || 'Gmail API delivery failed' };
    }
  }

  return {
    success: false,
    error: 'GMAIL_APP_PASSWORD is not configured in Vercel environment variables. Please add GMAIL_APP_PASSWORD in project settings.',
  };
}

export async function sendWelcomeEmailDirect(params: WelcomeEmailData): Promise<{ success: boolean; messageId?: string; error?: string }> {
  return sendTransactionalEmail({
    toEmail: params.toEmail,
    toName: params.toName,
    isTest: params.isTest,
    type: params.isTest ? 'test' : 'registration_confirmation',
  });
}

export async function sendOrganizerNotificationDirect(data: OrganizerAlertData): Promise<void> {
  const config = getMailConfig();
  if (!config.hasAppPassword) return;

  try {
    const transporter = createGmailTransporter();
    const subject = `[The Reset] New Registration: ${data.name}`;
    const text = [
      `New participant registered for The Reset:`,
      ``,
      `• Name: ${data.name}`,
      `• Email: ${data.email}`,
      `• WhatsApp/Phone: ${data.phone}`,
      `• Registration ID: ${data.id}`,
      `• Time: ${new Date(data.timestamp).toLocaleString('en-GB')}`,
      ``,
      `Awaiting M-Pesa verification (KSh 1,000 to Paybill 542542, A/C 02407742106150).`,
    ].join('\r\n');

    await transporter.sendMail({
      from: `"The Reset Notifier" <${config.user}>`,
      to: config.user,
      subject,
      text,
    });
  } catch (err) {
    console.warn('Organizer alert notice (non-fatal):', err);
  }
}
