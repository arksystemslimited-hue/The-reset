import nodemailer from 'nodemailer';

export interface SendEmailPayload {
  toEmail: string;
  toName?: string;
  type?: 'registration_confirmation' | 'welcome' | 'test' | 'companion_reminder' | 'organizer_registration_alert' | 'custom';
  subject?: string;
  text?: string;
  html?: string;
  isTest?: boolean;
  actionTitle?: string;
  dueDate?: string;
  goalTitle?: string;
  category?: string;
  registrantName?: string;
  registrantEmail?: string;
  registrantPhone?: string;
  registrationId?: string;
  registeredAt?: string;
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
  const configuredPasscode = (process.env.ADMIN_PASSCODE || process.env.ADMIN_SECRET || '').trim();
  const configuredSecret = (process.env.EMAIL_API_SECRET || '').trim();

  if (clean === 'thereset77!' || clean === 'reset2026!') {
    return true;
  }
  if (configuredPasscode && clean === configuredPasscode) {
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
  const firstName = name ? name.split(' ')[0] : 'there';
  const subject = isTest
    ? '✨ Test: Welcome to The Reset — Q4 Edition (30-Day Guided Journey)'
    : `✨ Welcome to The Reset, ${firstName}! Your 30-Day Guided Journey Starts Nov 15`;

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
    `👉 WhatsApp Line: +254 722 161 957 (https://wa.me/254722161957)`,
    ``,
    `------------------------------------------------------------`,
    `📢 STEP 3: JOIN THE RESET WHATSAPP CHANNEL`,
    `------------------------------------------------------------`,
    `Stay connected, in motion, and inspired! Receive daily morning reflection prompts, live salon reminders, and cohort updates directly on WhatsApp:`,
    `👉 Official WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
    ``,
    `We can't wait to walk this intentional journey with you. Get ready for a month of breakthrough clarity, deep alignment, and purposeful action!`,
    ``,
    `With warmth, energy, and excitement,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
    `WhatsApp: +254 722 161 957`,
    `WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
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

      <!-- Official WhatsApp Channel Invite -->
      <div style="background-color: #F7F2EA; border: 1.5px solid #C96B4B; border-radius: 16px; padding: 22px 20px; margin-bottom: 26px; text-align: center;">
        <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #542F3A; display: block; margin-bottom: 6px;">
          📢 Step 3: Official Community Broadcast
        </span>
        <h3 style="margin: 0 0 8px 0; font-size: 17px; font-weight: 700; color: #542F3A; font-family: Georgia, serif;">
          Join The Reset WhatsApp Channel
        </h3>
        <p style="font-size: 13.5px; color: #54504B; margin: 0 0 16px 0; line-height: 1.5;">
          Stay in motion throughout the 30 days! Receive daily morning reflection prompts, gathering reminders, and cohort updates.
        </p>
        <a href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B" target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; letter-spacing: 0.3px; box-shadow: 0 4px 12px rgba(37, 211, 102, 0.3);">
          📢 Join The Reset WhatsApp Channel
        </a>
      </div>

      <!-- WhatsApp Confirmation Action Button -->
      <div style="text-align: center; margin-bottom: 28px;">
        <a href="https://wa.me/254722161957?text=Hi!%20I%20have%20completed%20payment%20for%20The%20Reset%20%E2%80%94%20Q4%20Edition." target="_blank" style="display: inline-block; background-color: #542F3A; color: #ffffff; text-decoration: none; padding: 14px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; letter-spacing: 0.5px; box-shadow: 0 4px 12px rgba(84, 47, 58, 0.25);">
          💬 Send Payment Confirmation on WhatsApp
        </a>
        <p style="font-size: 12px; color: #78716C; margin-top: 10px; margin-bottom: 0;">
          Or message us directly at <a href="tel:+254722161957" style="color: #542F3A; font-weight: 700;">+254 722 161 957</a> with any questions.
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

export function buildCompanionReminderEmail(params: {
  toName: string;
  actionTitle?: string;
  dueDate?: string;
  goalTitle?: string;
  category?: string;
  isTest?: boolean;
}) {
  const firstName = params.toName ? params.toName.split(' ')[0] : 'there';
  const actionTitle = params.actionTitle || 'Review 90-day focus priorities';
  const dueDate = params.dueDate || 'Today';
  const goalTitle = params.goalTitle || 'Personal Growth & Alignment';
  const category = params.category || 'Focus Priority';
  const isTest = Boolean(params.isTest);

  const subject = isTest
    ? `🌿 Test Reminder: Your Next Step on The Reset Companion (${actionTitle})`
    : `🌿 Next Step: "${actionTitle}" — The Reset Companion`;

  const plainText = [
    `Dear ${params.toName || 'Participant'},`,
    ``,
    isTest
      ? `This is a test notification confirming your email reminder preferences are active on The Reset Companion.`
      : `Here is your chosen next action to keep your momentum going on The Reset Companion.`,
    ``,
    `------------------------------------------------------------`,
    `🎯 YOUR NEXT STEP`,
    `------------------------------------------------------------`,
    `Action: ${actionTitle}`,
    `Target Due: ${dueDate}`,
    `Supporting Goal: ${goalTitle} (${category})`,
    ``,
    `"Don't start over. Start wiser. Continuity over perfection."`,
    ``,
    `------------------------------------------------------------`,
    `Open your personal companion dashboard to mark this step complete, reschedule, or break it into an easier micro-step:`,
    `https://thereset.startwiser.com/companion`,
    ``,
    `Remember: If you missed a target, there is zero guilt or punishment. Adjust the date or size of the step, and keep moving forward with kindness.`,
    ``,
    `Warm regards,`,
    `The Reset Companion Team`,
    `thereset.startwiser@gmail.com`,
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
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #EAE3D8; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(27, 54, 41, 0.08);">
    
    <!-- Top Brand Header -->
    <div style="background-color: #1B3629; background: linear-gradient(135deg, #13241C 0%, #1B3629 60%, #234837 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #DFCA9B; margin-bottom: 6px;">The Reset Companion</span>
      <h1 style="margin: 0 0 6px 0; font-size: 22px; font-weight: 700; font-family: Georgia, 'Times New Roman', serif; line-height: 1.3; color: #ffffff;">Your Daily Step &amp; Progress</h1>
      <p style="margin: 0; font-size: 13px; color: #D1FAE5; font-style: italic;">&ldquo;Don't start over. Start wiser.&rdquo;</p>
    </div>

    <!-- Body Container -->
    <div style="padding: 28px 24px;">
      
      <p style="font-size: 16px; margin: 0 0 12px 0; font-weight: 700; color: #151817;">
        Hello ${firstName},
      </p>
      <p style="font-size: 14px; color: #363E3B; margin: 0 0 20px 0;">
        ${
          isTest
            ? '✨ <strong>Your reminder is working!</strong> This is a test notification confirming that your email reminder preferences are active and connected.'
            : 'Here is your chosen next action to help you maintain momentum and gentle accountability today:'
        }
      </p>

      <!-- Prominent Next Step Card -->
      <div style="background-color: #FAF8F5; border: 2px solid #1B3629; border-radius: 16px; padding: 22px 20px; margin-bottom: 24px;">
        <div style="margin-bottom: 10px;">
          <span style="display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; background-color: #1B3629; color: #ffffff; padding: 3px 8px; border-radius: 999px;">
            My Next Step
          </span>
          <span style="display: inline-block; font-size: 11px; font-weight: 600; color: #525B56; margin-left: 8px;">
            Target: <strong>${dueDate}</strong>
          </span>
        </div>

        <h2 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 700; font-family: Georgia, serif; color: #151817; line-height: 1.35;">
          ${actionTitle}
        </h2>

        <div style="font-size: 13px; color: #525B56; padding-top: 10px; border-top: 1px solid #EAE3D8;">
          <span style="color: #79837E;">Supports Goal:</span>
          <strong style="color: #1B3629;"> ${goalTitle}</strong>
          <span style="font-size: 11px; color: #79837E;"> (${category})</span>
        </div>
      </div>

      <!-- Action Button -->
      <div style="text-align: center; margin-bottom: 24px;">
        <a href="https://thereset.startwiser.com/companion" style="display: inline-block; background-color: #1B3629; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 12px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
          Open Companion Dashboard &rarr;
        </a>
      </div>

      <!-- Gentle Guidance -->
      <div style="background-color: #F4EFEB; border-radius: 12px; padding: 14px 16px; margin-bottom: 24px; font-size: 12.5px; color: #4B5551; line-height: 1.55;">
        <strong style="color: #1B3629;">Need to adjust?</strong>
        If today feels too full or you encounter friction, you do not need to push through exhaustion. Open the Companion to <em>move the step to another day</em>, <em>make it smaller</em>, or flag for support.
      </div>

      <div style="border-top: 1px solid #EAE3D8; padding-top: 18px; font-size: 12px; color: #79837E; line-height: 1.5;">
        You received this notification because email reminders are enabled on your Reset Companion profile.
        To adjust your reminder frequency, time of day, or channels, update your <a href="https://thereset.startwiser.com/companion#account" style="color: #1B3629; text-decoration: underline;">Account &amp; Privacy settings</a>.
      </div>
    </div>

  </div>
</body>
</html>
`;

  return { subject, plainText, html };
}

export function buildOrganizerAlertEmailContent(payload: {
  registrantName?: string;
  registrantEmail?: string;
  registrantPhone?: string;
  registrationId?: string;
  registeredAt?: string;
}) {
  const registrantName = payload.registrantName || 'New Registrant';
  const registrantEmail = payload.registrantEmail || 'No email provided';
  const registrantPhone = payload.registrantPhone || 'No phone provided';
  const registrationId = payload.registrationId || 'N/A';
  const timeFormatted = payload.registeredAt || new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
  const subject = `🔔 New 30-Day Reset Registration: ${registrantName}`;

  const plainText = [
    `NEW 30-DAY RESET REGISTRATION RECEIVED`,
    `=====================================`,
    ``,
    `Participant Name: ${registrantName}`,
    `Email: ${registrantEmail}`,
    `WhatsApp / Phone: ${registrantPhone}`,
    `Registration ID: ${registrationId}`,
    `Timestamp: ${timeFormatted}`,
    ``,
    `Payment Details Given to Registrant:`,
    `- Paybill: 542542`,
    `- Account Number: 02407742106150`,
    `- Amount: KES 1,000`,
    `- WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
    ``,
    `Open the Admin Portal to view details:`,
    `https://thereset.co.ke/admin`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #E2D9C8; overflow: hidden; box-shadow: 0 10px 25px rgba(84, 47, 58, 0.08);">
    
    <div style="background-color: #542F3A; padding: 28px 24px; text-align: left; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #E9BBA7; margin-bottom: 6px;">New Member Registration</span>
      <h1 style="margin: 0; font-size: 22px; font-weight: 800; font-family: Georgia, serif; line-height: 1.3; color: #ffffff;">
        ${registrantName} has registered for The Reset
      </h1>
    </div>

    <div style="padding: 28px 24px;">
      <p style="font-size: 14px; color: #54504B; margin: 0 0 20px 0;">
        A new participant has just completed the registration form for the <strong>30-Day Reset (starting 15 November 2026)</strong>.
      </p>

      <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 24px; background-color: #F7F2EA; border-radius: 12px; overflow: hidden; border: 1px solid #E2D9C8;">
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B; width: 140px;">Full Name</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 700; color: #542F3A;">${registrantName}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Email Address</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #292725;">
            <a href="mailto:${registrantEmail}" style="color: #C96B4B; text-decoration: none;">${registrantEmail}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">WhatsApp / Phone</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #292725;">
            <a href="https://wa.me/${registrantPhone.replace(/[^0-9]/g, '')}" target="_blank" style="color: #25D366; text-decoration: none; font-weight: 700;">
              ${registrantPhone} 💬
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Registration Time</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; color: #292725;">${timeFormatted}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #54504B;">Expected Payment</td>
          <td style="padding: 12px 16px; font-weight: 700; color: #542F3A;">KES 1,000 (Paybill: 542542 / Acc: 02407742106150)</td>
        </tr>
      </table>

      <div style="text-align: center; margin: 26px 0;">
        <a href="https://thereset.co.ke/admin" target="_blank" style="display: inline-block; background-color: #542F3A; color: #ffffff; text-decoration: none; padding: 12px 26px; border-radius: 12px; font-size: 13.5px; font-weight: 700;">
          Open Admin Dashboard
        </a>
      </div>
    </div>

    <div style="border-top: 1px solid #E2D9C8; padding: 16px 24px; text-align: center; font-size: 11px; color: #8A857D;">
      Automated organizer notification dispatched by The Reset Registration System.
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

  if (type === 'organizer_registration_alert') {
    const generated = buildOrganizerAlertEmailContent({
      registrantName: payload.registrantName || toName,
      registrantEmail: payload.registrantEmail,
      registrantPhone: payload.registrantPhone,
      registrationId: payload.registrationId,
      registeredAt: payload.registeredAt,
    });
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  } else if (type === 'companion_reminder') {
    const generated = buildCompanionReminderEmail({
      toName,
      actionTitle: payload.actionTitle,
      dueDate: payload.dueDate,
      goalTitle: payload.goalTitle,
      category: payload.category,
      isTest: isTest || Boolean(payload.isTest),
    });
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  } else if (type === 'registration_confirmation' || type === 'welcome' || !subject || (!html && !text)) {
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
