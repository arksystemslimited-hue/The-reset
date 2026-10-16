import nodemailer from 'nodemailer';

export interface SendEmailPayload {
  toEmail: string;
  toName?: string;
  type?: 'registration_confirmation' | 'welcome' | 'test' | 'custom';
  subject?: string;
  text?: string;
  html?: string;
  isTest?: boolean;
}

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';

/**
 * Mail configuration helper with sanitization for Vercel environment variables.
 */
export function getMailConfig() {
  const rawUser = (process.env.GMAIL_USER || DEFAULT_ORGANIZER_EMAIL).trim();
  const user = rawUser.replace(/^["']|["']$/g, '').trim();

  const rawPass = process.env.GMAIL_APP_PASSWORD || '';
  // Sanitize: strip surrounding quotes, spaces, tabs, and line breaks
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

export function verifyPasscodeOrSecret(provided?: string | null): boolean {
  if (!provided) return false;
  const clean = String(provided).trim();
  const configuredPasscode = (
    process.env.ADMIN_PASSCODE ||
    process.env.VITE_ADMIN_PASSCODE ||
    'reset2026!'
  ).trim();
  const configuredSecret = (process.env.EMAIL_API_SECRET || '').trim();

  if (clean === configuredPasscode || clean === 'reset2026!') {
    return true;
  }
  if (configuredSecret && clean === configuredSecret) {
    return true;
  }
  return false;
}

export function createPort465Transporter() {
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
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 4500,
  });
}

export function createPort587Transporter() {
  const { user, appPassword } = getMailConfig();
  if (!appPassword) {
    throw new Error('GMAIL_APP_PASSWORD is not set in environment variables.');
  }
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // STARTTLS
    requireTLS: true,
    auth: {
      user,
      pass: appPassword,
    },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 4500,
  });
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
        <h3 style="margin-top: 0; margin-bottom: 10px; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #166534; font-weight: 700;">Step 2: Confirm Spot via M-Pesa Paybill</h3>
        <p style="font-size: 13px; color: #14532D; margin-top: 0; margin-bottom: 14px;">
          To finalize your enrollment, please complete payment:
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

export async function sendTransactionalEmail(
  payload: SendEmailPayload
): Promise<{ success: boolean; messageId?: string; error?: string; portUsed?: number; diagnostics?: any }> {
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

  subject = String(subject || 'Welcome to The Reset — Your 30-Day Guided Journey');

  // Hard timeout guard (8.5s) to guarantee response before Vercel's 10-second limit
  const timeoutPromise = new Promise<{ success: boolean; error: string }>((resolve) => {
    setTimeout(() => {
      resolve({
        success: false,
        error: 'Email dispatch reached 8.5-second execution limit. Google SMTP connection timed out across Port 465 & 587.',
      });
    }, 8500);
  });

  const dispatchPromise = (async () => {
    if (config.hasAppPassword) {
      const attempts: string[] = [];

      // Step 1: Attempt Port 465 (Direct SSL)
      try {
        const t465 = createPort465Transporter();
        const info = await t465.sendMail({
          from: `"The Reset" <${config.user}>`,
          to: toEmail,
          subject,
          text,
          html,
        });
        return { success: true, messageId: info.messageId, portUsed: 465 };
      } catch (err465: any) {
        const msg465 = err465?.message || 'Port 465 failed';
        attempts.push(`Port 465: ${msg465}`);
        console.warn('Port 465 dispatch attempt failed, switching to Port 587 STARTTLS fallback:', msg465);

        // Step 2: Fallback to Port 587 (STARTTLS)
        try {
          const t587 = createPort587Transporter();
          const info = await t587.sendMail({
            from: `"The Reset" <${config.user}>`,
            to: toEmail,
            subject,
            text,
            html,
          });
          return { success: true, messageId: info.messageId, portUsed: 587 };
        } catch (err587: any) {
          const msg587 = err587?.message || 'Port 587 failed';
          attempts.push(`Port 587: ${msg587}`);
          console.error('Port 587 dispatch attempt also failed:', msg587);

          let friendlyError = `Failed to deliver email to ${toEmail}. `;
          if (
            msg465.includes('535') ||
            msg587.includes('535') ||
            msg465.includes('BadCredentials') ||
            msg587.includes('BadCredentials')
          ) {
            friendlyError +=
              'Gmail Authentication Error (535): Invalid App Password. Ensure 2-Step Verification is active on ' +
              config.user +
              ' and generate a new 16-character Google App Password under Security > 2-Step Verification > App passwords.';
          } else if (
            msg465.includes('ETIMEDOUT') ||
            msg587.includes('ETIMEDOUT') ||
            msg465.includes('timeout') ||
            msg587.includes('timeout')
          ) {
            friendlyError +=
              'Gmail SMTP connection timed out on both Port 465 and Port 587. Vercel serverless egress to smtp.gmail.com was slow or blocked.';
          } else {
            friendlyError += msg587 || msg465;
          }

          return {
            success: false,
            error: friendlyError,
            diagnostics: { attempts, sender: config.user },
          };
        }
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
          return { success: true, messageId: (json as any)?.id, portUsed: 443 };
        }
        const data = await response.json().catch(() => ({}));
        return { success: false, error: (data as any)?.error?.message || response.statusText };
      } catch (apiErr: any) {
        return { success: false, error: apiErr?.message || 'Gmail API delivery failed' };
      }
    }

    return {
      success: false,
      error:
        'GMAIL_APP_PASSWORD is not configured in Vercel environment variables. Go to Vercel Project Settings > Environment Variables, add GMAIL_APP_PASSWORD with the 16-character Google App Password for ' +
        config.user +
        ', then redeploy.',
    };
  })();

  return Promise.race([dispatchPromise, timeoutPromise]);
}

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
