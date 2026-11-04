import fs from 'fs';
import nodemailer from 'nodemailer';

const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';
const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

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

function buildWelcomeEmailContent(name: string) {
  const firstName = name ? name.split(' ')[0] : 'there';
  const subject = `✨ Welcome to The Reset, ${firstName}! Your 30-Day Guided Journey Starts Nov 15`;

  const plainText = [
    `Dear ${name},`,
    ``,
    `WELCOME TO THE RESET — Q4 EDITION! 🎉`,
    ``,
    `We are thrilled and energized to welcome you to this transformative 30-day experience. Taking intentional time to pause, reflect, and realign is one of the most powerful gifts you can give yourself.`,
    ``,
    `Before you rush into another round of new year's resolutions, you are choosing a wiser path: understanding the year you've lived so you can step into the year ahead with genuine clarity, purpose, and focused momentum.`,
    ``,
    `"Don't start over. Start wiser."`,
    ``,
    `------------------------------------------------------------`,
    `🌿 WHAT YOU WILL EXPERIENCE OVER THE 30 DAYS`,
    `------------------------------------------------------------`,
    `The Reset is built on four comprehensive pillars designed to touch every core dimension of your life:`,
    ``,
    `1. REFLECT — Understand Your Year`,
    `   Unpack your wins, setbacks, and recurring patterns. Identify what to celebrate, what to change, and what lessons are worth carrying forward.`,
    ``,
    `2. REBUILD — Financial Wellbeing`,
    `   Develop an intentional relationship with money, master realistic budgeting, manage everyday expenses, and build a sustainable 90-day financial cushion.`,
    ``,
    `3. RESTORE — Health & Wellbeing`,
    `   Reclaim your vitality through practical, sustainable habits around sleep, movement, everyday nutrition, and stress management.`,
    ``,
    `4. REALIGN — Design Your Next Chapter`,
    `   Bring your insights together, select 3–5 core priorities, and lock in an actionable 90-day plan with clear milestones and accountability.`,
    ``,
    `------------------------------------------------------------`,
    `🗓️ THE 4-WEEK JOURNEY AT A GLANCE`,
    `------------------------------------------------------------`,
    `• Week 1: Reflect — Review the year, recognize patterns & capture lessons.`,
    `• Week 2: Rebuild — Explore financial wellbeing & intentional money habits.`,
    `• Week 3: Restore — Practical approaches to health, sleep & daily vitality.`,
    `• Week 4: Realign — Connect insights, set priorities & build your 90-day roadmap.`,
    ``,
    `------------------------------------------------------------`,
    `📦 WHAT YOU WILL RECEIVE`,
    `------------------------------------------------------------`,
    `✓ Daily bite-sized guided reflection prompts that fit into your day`,
    `✓ Your personal Participant Workbook (exercises, audits & worksheets)`,
    `✓ Practical learning sessions & guest discussions on money and health`,
    `✓ An encouraging, supportive community accountability group`,
    ``,
    `------------------------------------------------------------`,
    `📍 PROGRAMME ESSENTIALS`,
    `------------------------------------------------------------`,
    `• Start Date: 15 November 2026`,
    `• Duration: 30 Days (Daily steps & check-ins)`,
    `• Format: Virtual / Online (Accessible from anywhere via phone or laptop)`,
    `• Participation Fee: KSh 1,000 (Inclusive of the participant workbook)`,
    ``,
    `------------------------------------------------------------`,
    `💳 STEP 2: CONFIRM YOUR ENROLLMENT VIA M-PESA PAYBILL`,
    `------------------------------------------------------------`,
    `Your spot is tentatively reserved. To confirm your enrollment and receive early workbook access, please complete your KSh 1,000 payment:`,
    ``,
    `• Paybill (Business No): 542542`,
    `• Account Number: 02407742106150`,
    `• Amount: KSh 1,000`,
    ``,
    `Once you complete payment, please forward your M-Pesa confirmation message or drop us a quick text on WhatsApp:`,
    `👉 WhatsApp Line: +254 708 649 608 (https://wa.me/254708649608)`,
    ``,
    `We can't wait to walk this intentional journey with you. Get ready for a month of breakthrough clarity, deep alignment, and purposeful action!`,
    ``,
    `With warmth, energy, and excitement,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
    `WhatsApp: +254 708 649 608`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 28px 12px; background-color: #FAF8F5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #151817; line-height: 1.65; -webkit-font-smoothing: antialiased;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #EAE3D8; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(27, 54, 41, 0.08);">
    
    <!-- Hero Header Banner -->
    <div style="background-color: #1B3629; background: linear-gradient(135deg, #13241C 0%, #1B3629 60%, #234837 100%); padding: 38px 28px; text-align: center; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2.5px; color: #DFCA9B; margin-bottom: 8px;">The Reset — Q4 Edition</span>
      <h1 style="margin: 0 0 10px 0; font-size: 26px; font-weight: 700; font-family: Georgia, 'Times New Roman', serif; line-height: 1.25; color: #ffffff;">Turn the year you've lived into the vision you need.</h1>
      <p style="margin: 0; font-size: 13px; color: #D1FAE5; font-style: italic; letter-spacing: 0.5px;">&ldquo;Don't start over. Start wiser.&rdquo;</p>
    </div>

    <!-- Main Content Container -->
    <div style="padding: 32px 26px;">
      
      <!-- Warm Welcoming Intro -->
      <div style="margin-bottom: 26px;">
        <p style="font-size: 18px; margin: 0 0 14px 0; font-weight: 700; color: #151817;">
          Welcome aboard, ${firstName}! 🎉
        </p>
        <p style="font-size: 15px; color: #2B302D; margin: 0 0 14px 0; line-height: 1.65;">
          We are thrilled and excited to have you join <strong>The Reset — Q4 Edition</strong>! Deciding to pause, reflect, and intentionally align your direction is one of the highest-leverage investments you can make for your personal, leadership, and financial future.
        </p>
        <p style="font-size: 14px; color: #4B5551; margin: 0; line-height: 1.65;">
          While most people rush into January setting hasty resolutions, you are dedicating 30 structured days to understand your experiences, uncover recurring patterns, strengthen your wellbeing, and build an intentional 90-day roadmap for 2027.
        </p>
      </div>

      <!-- The Four Pillars Section -->
      <div style="margin-bottom: 28px; background-color: #FAF8F5; border: 1px solid #EAE3D8; border-radius: 16px; padding: 22px 20px;">
        <div style="margin-bottom: 14px;">
          <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #2F5D47;">The Core Framework</span>
          <h2 style="margin: 4px 0 0 0; font-size: 17px; font-weight: 700; color: #151817; font-family: Georgia, serif;">Four Pillars. One Intentional Reset.</h2>
        </div>

        <div style="display: grid; gap: 12px;">
          <!-- Pillar 1 -->
          <div style="background-color: #ffffff; border: 1px solid #E7DFD4; border-radius: 10px; padding: 12px 14px; margin-bottom: 8px;">
            <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #1B3629;">
              🔍 Pillar 1: REFLECT — Understand Your Year
            </p>
            <p style="margin: 0; font-size: 12.5px; color: #525B56; line-height: 1.5;">
              Unpack your wins, challenges, and recurring patterns. Celebrate milestones and clarify what to continue, change, or leave behind.
            </p>
          </div>

          <!-- Pillar 2 -->
          <div style="background-color: #ffffff; border: 1px solid #E7DFD4; border-radius: 10px; padding: 12px 14px; margin-bottom: 8px;">
            <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #1B3629;">
              💰 Pillar 2: REBUILD — Financial Wellbeing
            </p>
            <p style="margin: 0; font-size: 12.5px; color: #525B56; line-height: 1.5;">
              Develop a healthy relationship with money: master everyday budgeting, prioritize savings &amp; debt, and build a realistic 90-day cashflow plan.
            </p>
          </div>

          <!-- Pillar 3 -->
          <div style="background-color: #ffffff; border: 1px solid #E7DFD4; border-radius: 10px; padding: 12px 14px; margin-bottom: 8px;">
            <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #1B3629;">
              🌱 Pillar 3: RESTORE — Health &amp; Wellbeing
            </p>
            <p style="margin: 0; font-size: 12.5px; color: #525B56; line-height: 1.5;">
              Reclaim physical and mental energy with sustainable habits for sleep, nutrition, movement, and stress management.
            </p>
          </div>

          <!-- Pillar 4 -->
          <div style="background-color: #ffffff; border: 1px solid #E7DFD4; border-radius: 10px; padding: 12px 14px;">
            <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #1B3629;">
              🎯 Pillar 4: REALIGN — Design Your Next Chapter
            </p>
            <p style="margin: 0; font-size: 12.5px; color: #525B56; line-height: 1.5;">
              Connect your reflections, select 3–5 core priorities, and construct an actionable 90-day roadmap with accountability for Q1.
            </p>
          </div>
        </div>
      </div>

      <!-- Experience & Format Highlights -->
      <div style="margin-bottom: 28px; background-color: #ffffff; border: 1px solid #EAE3D8; border-radius: 16px; padding: 20px;">
        <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #2F5D47; display: block; margin-bottom: 10px;">What's In Store For You</span>
        <ul style="margin: 0; padding-left: 20px; font-size: 13.5px; color: #363E3B; line-height: 1.7;">
          <li><strong>Daily Guided Prompts:</strong> Bite-sized, thought-provoking prompts that fit smoothly into your everyday schedule without overwhelm.</li>
          <li><strong>The Participant Workbook:</strong> Your personal guided journal containing structured exercises, life audits, and 90-day planning templates.</li>
          <li><strong>Practical Learning Sessions:</strong> Real-world discussions on personal finances and health habits with guest contributors as confirmed.</li>
          <li><strong>Supportive Community:</strong> Stay committed and motivated alongside peers dedicating focused time to their life direction.</li>
        </ul>
      </div>

      <!-- Key Programme Details Card -->
      <div style="background-color: #FAF8F5; border: 1px solid #EAE3D8; border-radius: 14px; padding: 18px 20px; margin-bottom: 26px;">
        <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #1B3629; display: block; margin-bottom: 12px;">Programme Particulars</span>
        <table style="width: 100%; font-size: 13.5px; color: #292524; border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 0; color: #78716C; width: 130px; font-weight: 500;">Start Date:</td>
            <td style="padding: 6px 0; font-weight: 700; color: #151817;">15 November 2026</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #78716C; font-weight: 500;">Duration:</td>
            <td style="padding: 6px 0; font-weight: 700; color: #151817;">30 Days (Daily steps &amp; check-ins)</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #78716C; font-weight: 500;">Format:</td>
            <td style="padding: 6px 0; font-weight: 700; color: #151817;">Virtual / Online (Accessible anywhere)</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #78716C; font-weight: 500;">Investment:</td>
            <td style="padding: 6px 0; font-weight: 700; color: #1B3629;">KSh 1,000 (Workbook included)</td>
          </tr>
        </table>
      </div>

      <!-- Step 2: Payment Instructions Card -->
      <div style="background-color: #F3F7F4; border: 1.5px solid #2F5D47; border-radius: 16px; padding: 22px 20px; margin-bottom: 26px;">
        <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #1B3629; display: block; margin-bottom: 6px;">Step 2: Confirm Spot via M-Pesa Paybill</span>
        <p style="font-size: 13.5px; color: #234837; margin-top: 0; margin-bottom: 14px;">
          Your spot is tentatively reserved. To finalize your registration and receive early workbook access:
        </p>
        
        <div style="background-color: #ffffff; border-radius: 12px; padding: 16px; border: 1px solid #D1E2D8; font-family: monospace; font-size: 14px; margin-bottom: 14px;">
          <div style="margin-bottom: 8px; display: flex; justify-content: space-between;">
            <span style="color: #65716C; font-family: -apple-system, sans-serif; font-size: 12px; text-transform: uppercase; font-weight: 600;">Paybill (Business No):</span>
            <span style="font-size: 16px; color: #1B3629; font-weight: 800; font-family: monospace;">542542</span>
          </div>
          <div style="margin-bottom: 8px; display: flex; justify-content: space-between;">
            <span style="color: #65716C; font-family: -apple-system, sans-serif; font-size: 12px; text-transform: uppercase; font-weight: 600;">Account Number:</span>
            <span style="font-size: 16px; color: #1B3629; font-weight: 800; font-family: monospace;">02407742106150</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #65716C; font-family: -apple-system, sans-serif; font-size: 12px; text-transform: uppercase; font-weight: 600;">Amount:</span>
            <span style="font-size: 16px; color: #1B3629; font-weight: 800; font-family: monospace;">KSh 1,000</span>
          </div>
        </div>

        <p style="font-size: 12.5px; color: #234837; margin: 0; line-height: 1.5;">
          📲 <strong>Quick steps on your phone:</strong> Lipa na M-Pesa &gt; Pay Bill &gt; Enter <strong>542542</strong> &gt; Account <strong>02407742106150</strong> &gt; Amount <strong>1,000</strong> &gt; Enter M-Pesa PIN.
        </p>
      </div>

      <!-- WhatsApp Confirmation Action Button -->
      <div style="text-align: center; margin-bottom: 28px;">
        <a href="https://wa.me/254708649608?text=Hi!%20I%20have%20completed%20payment%20for%20The%20Reset%20%E2%80%94%20Q4%20Edition." target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; padding: 14px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; letter-spacing: 0.5px; box-shadow: 0 4px 12px rgba(37, 211, 102, 0.3);">
          💬 Send Payment Confirmation on WhatsApp
        </a>
        <p style="font-size: 12px; color: #78716C; margin-top: 10px; margin-bottom: 0;">
          Or message us directly at <a href="tel:+254708649608" style="color: #1B3629; font-weight: 700;">+254 708 649 608</a> with any questions.
        </p>
      </div>

      <!-- Inspiring Sign-off Footer -->
      <div style="border-top: 1px solid #EAE3D8; padding-top: 24px; text-align: center;">
        <p style="margin: 0 0 6px 0; font-family: Georgia, serif; font-size: 18px; font-style: italic; color: #1B3629; font-weight: 700;">
          &ldquo;Don't start over. Start wiser.&rdquo;
        </p>
        <p style="margin: 0 0 16px 0; font-size: 13px; color: #65716C;">
          Get ready for a month of breakthrough clarity, renewed confidence, and focused momentum.
        </p>
        <p style="margin: 0; font-size: 13px; color: #363E3B;">
          With warmth, energy, and excitement,<br>
          <strong style="color: #1B3629;">The Reset Team</strong><br>
          <a href="mailto:thereset.startwiser@gmail.com" style="color: #2F5D47; text-decoration: none;">thereset.startwiser@gmail.com</a>
        </p>
      </div>

    </div>
  </div>
</body>
</html>
`;

  return { subject, plainText, html };
}

async function dispatchEmailDirect(toEmail: string, toName: string) {
  const config = getMailConfig();
  if (!config.hasAppPassword) {
    return { success: false, error: 'GMAIL_APP_PASSWORD not configured' };
  }

  const { subject, plainText, html } = buildWelcomeEmailContent(toName);

  // Try Port 465 SSL first
  try {
    const t465 = createPort465Transporter(config.user, config.appPassword);
    const info = await t465.sendMail({
      from: `"The Reset" <${config.user}>`,
      to: toEmail,
      subject,
      text: plainText,
      html,
    });
    return { success: true, messageId: info.messageId, portUsed: 465 };
  } catch (err465: any) {
    console.warn('Port 465 attempt failed in register, trying Port 587:', err465?.message);
    try {
      const t587 = createPort587Transporter(config.user, config.appPassword);
      const info = await t587.sendMail({
        from: `"The Reset" <${config.user}>`,
        to: toEmail,
        subject,
        text: plainText,
        html,
      });
      return { success: true, messageId: info.messageId, portUsed: 587 };
    } catch (err587: any) {
      return { success: false, error: err587?.message || err465?.message };
    }
  }
}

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

    const mailConfig = getMailConfig();

    let emailSent = false;
    let emailMessageId: string | null = null;
    let emailError: string | null = null;
    let portUsed: number | null = null;

    try {
      const emailResult = await dispatchEmailDirect(trimmedEmail, trimmedName);
      emailSent = Boolean(emailResult.success);
      emailMessageId = emailResult.messageId || null;
      emailError = emailResult.error || null;
      portUsed = emailResult.portUsed || null;
    } catch (sendErr: any) {
      console.error('Email dispatch threw in register:', sendErr);
      emailError = sendErr?.message || 'SMTP delivery failed';
    }

    // Persist registration in /tmp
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
