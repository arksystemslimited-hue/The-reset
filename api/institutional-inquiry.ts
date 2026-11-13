import fs from 'fs';
import nodemailer from 'nodemailer';

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';
const TMP_INQUIRIES_FILE = '/tmp/thereset_institutional_inquiries.json';

function getMailConfig() {
  const rawUser = (process.env.GMAIL_USER || DEFAULT_ORGANIZER_EMAIL).trim();
  const user = rawUser.replace(/^["']|["']$/g, '').trim();

  const rawPass = process.env.GMAIL_APP_PASSWORD || '';
  const appPassword = rawPass
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\s+/g, '')
    .trim();

  return {
    user,
    appPassword,
    hasAppPassword: Boolean(appPassword.length >= 8),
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

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildInquiryEmailContent(payload: {
  inquiryId: string;
  organisationName: string;
  organisationType: string;
  contactPerson: string;
  email: string;
  phone: string;
  focusArea: string;
  message: string;
  timestamp: string;
}) {
  const subject = `Institutional / General Inquiry: ${payload.organisationName} (${payload.organisationType})`;

  const plainText = [
    `NEW INSTITUTIONAL / CONTACT INQUIRY — THE RESET`,
    `==============================================`,
    ``,
    `Inquiry ID: ${payload.inquiryId}`,
    `Organisation: ${payload.organisationName}`,
    `Category: ${payload.organisationType}`,
    `Focus Area: ${payload.focusArea}`,
    `Contact Person: ${payload.contactPerson}`,
    `Email: ${payload.email}`,
    `Phone / WhatsApp: ${payload.phone || 'Not provided'}`,
    `Received At: ${payload.timestamp}`,
    ``,
    `Message:`,
    payload.message,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #E2D9C8; overflow: hidden; box-shadow: 0 10px 25px rgba(84, 47, 58, 0.08);">
    <div style="background-color: #542F3A; padding: 28px 24px; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #E9BBA7; margin-bottom: 6px;">The Reset · Organisational Development &amp; Learning</span>
      <h1 style="margin: 0; font-size: 21px; font-weight: 700; font-family: Georgia, serif; line-height: 1.3; color: #ffffff;">
        New Inquiry from ${escapeHtml(payload.contactPerson)}
      </h1>
    </div>

    <div style="padding: 26px 24px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 22px; background-color: #F7F2EA; border-radius: 12px; overflow: hidden; border: 1px solid #E2D9C8;">
        <tr>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B; width: 150px;">Organisation</td>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 700; color: #542F3A;">${escapeHtml(payload.organisationName)}</td>
        </tr>
        <tr>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Category</td>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; color: #292725;">${escapeHtml(payload.organisationType)}</td>
        </tr>
        <tr>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Focus Area</td>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #C96B4B;">${escapeHtml(payload.focusArea)}</td>
        </tr>
        <tr>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Contact Person</td>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #292725;">${escapeHtml(payload.contactPerson)}</td>
        </tr>
        <tr>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Email</td>
          <td style="padding: 11px 16px; border-bottom: 1px solid #E2D9C8;">
            <a href="mailto:${escapeHtml(payload.email)}" style="color: #C96B4B; font-weight: 600; text-decoration: none;">${escapeHtml(payload.email)}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 11px 16px; font-weight: 600; color: #54504B;">Phone / WhatsApp</td>
          <td style="padding: 11px 16px; color: #292725;">${escapeHtml(payload.phone || 'Not provided')}</td>
        </tr>
      </table>

      <div style="background-color: #FAEDE7; border: 1px solid #E9BBA7; border-radius: 12px; padding: 16px 18px; margin-bottom: 20px;">
        <span style="display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #542F3A; margin-bottom: 8px;">Message &amp; Context</span>
        <p style="margin: 0; font-size: 14px; color: #292725; line-height: 1.6; white-space: pre-line;">${escapeHtml(payload.message)}</p>
      </div>
    </div>

    <div style="border-top: 1px solid #E2D9C8; padding: 16px 24px; text-align: center; font-size: 11px; color: #7A756F;">
      Dispatched via thereset.co.ke Contact &amp; Institutional Inquiry Form · ${escapeHtml(payload.inquiryId)}
    </div>
  </div>
</body>
</html>
  `;

  return { subject, plainText, html };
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
      console.error('Fatal response error in institutional-inquiry:', fatal);
    }
  }
}

export default async function handler(req: any, res: any) {
  try {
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

    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    body = body || {};

    const organisationName = String(body.organisationName || 'Individual Inquiry').trim();
    const organisationType = String(body.organisationType || 'Business / Corporate').trim();
    const contactPerson = String(body.contactPerson || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const focusArea = String(body.focusArea || 'General Engagement').trim();
    const message = String(body.message || '').trim();

    if (!contactPerson || !email || !message) {
      return sendJsonResponse(res, 400, {
        success: false,
        error: 'Contact name, email address, and message are required.',
      });
    }

    const inquiryId = 'inq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const timestamp = new Date().toISOString();

    const record = {
      id: inquiryId,
      organisationName,
      organisationType,
      contactPerson,
      email,
      phone,
      focusArea,
      message,
      createdAt: timestamp,
    };

    try {
      let existing: any[] = [];
      if (fs.existsSync(TMP_INQUIRIES_FILE)) {
        existing = JSON.parse(fs.readFileSync(TMP_INQUIRIES_FILE, 'utf-8'));
      }
      existing.push(record);
      fs.writeFileSync(TMP_INQUIRIES_FILE, JSON.stringify(existing, null, 2));
    } catch (fsErr) {
      console.warn('Failed to persist institutional inquiry to /tmp:', fsErr);
    }

    const config = getMailConfig();
    let emailSent = false;
    let emailError: string | null = null;

    if (config.hasAppPassword) {
      const { subject, plainText, html } = buildInquiryEmailContent({
        inquiryId,
        organisationName,
        organisationType,
        contactPerson,
        email,
        phone,
        focusArea,
        message,
        timestamp,
      });

      try {
        const t465 = createPort465Transporter(config.user, config.appPassword);
        await t465.sendMail({
          from: `"The Reset" <${config.user}>`,
          replyTo: email,
          to: DEFAULT_ORGANIZER_EMAIL,
          subject,
          text: plainText,
          html,
        });
        emailSent = true;
      } catch (err465: any) {
        try {
          const t587 = createPort587Transporter(config.user, config.appPassword);
          await t587.sendMail({
            from: `"The Reset" <${config.user}>`,
            replyTo: email,
            to: DEFAULT_ORGANIZER_EMAIL,
            subject,
            text: plainText,
            html,
          });
          emailSent = true;
        } catch (err587: any) {
          emailError = err587?.message || err465?.message || 'SMTP delivery failed';
        }
      }
    } else {
      emailError = 'GMAIL_APP_PASSWORD not configured';
    }

    return sendJsonResponse(res, 200, {
      success: true,
      inquiryId,
      emailSent,
      emailError,
    });
  } catch (err: any) {
    console.error('Unhandled /api/institutional-inquiry error:', err);
    return sendJsonResponse(res, 500, {
      success: false,
      error: err?.message || 'Server error while processing institutional inquiry.',
    });
  }
}
