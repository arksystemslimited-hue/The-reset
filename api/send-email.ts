import nodemailer from 'nodemailer';

export interface SendEmailPayload {
  toEmail: string;
  toName?: string;
  type?:
    | 'registration_confirmation'
    | 'free_welcome'
    | 'welcome'
    | 'test'
    | 'companion_reminder'
    | 'organizer_registration_alert'
    | 'organizer_payment_alert'
    | 'annual_membership_confirmed'
    | 'institutional_inquiry_alert'
    | 'custom';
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
  interestArea?: string;
  registrationId?: string;
  registeredAt?: string;
  mpesaReference?: string;
  transactionId?: string;
  transactionType?: 'upgrade' | 'renewal';
  membershipStartDate?: string;
  membershipExpiryDate?: string;
  organisationName?: string;
  organisationType?: string;
  contactPerson?: string;
  inquiryEmail?: string;
  inquiryPhone?: string;
  focusArea?: string;
  inquiryMessage?: string;
  inquiryId?: string;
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
    ? 'Test: Welcome to The Reset — Free Community Access & Onboarding'
    : `Welcome to The Reset, ${firstName} — Your Free Community Access`;

  const plainText = [
    `Dear ${name},`,
    ``,
    `WELCOME TO THE RESET — A SPACE FOR BECOMING.`,
    `Your growth, in motion.`,
    ``,
    `Welcome to The Reset.`,
    `You've just taken the first step into a community built around growth, discovery, connection and intentional action.`,
    `Take your time to explore. There's no payment required to begin experiencing The Reset.`,
    ``,
    `------------------------------------------------------------`,
    `YOUR FOUR-STAGE WELCOME & ORIENTATION JOURNEY`,
    `------------------------------------------------------------`,
    `01. WELCOME — Our philosophy & four community pillars:`,
    `• GROW — Develop personally, professionally and practically.`,
    `• DISCOVER — Explore identity, purpose, interests and new perspectives.`,
    `• CONNECT — Build meaningful relationships, conversations and community.`,
    `• MOVE — Translate reflection and learning into intentional action.`,
    ``,
    `02. DISCOVER — Explore our open series & programmes:`,
    `• Conversations (IDENTITY: The Ship of Theseus): https://thereset.co.ke/conversations`,
    `• Flagship Programme Overview (The 30-Day Reset): https://thereset.co.ke/programmes`,
    ``,
    `03. EXPERIENCE — Step directly into open community spaces:`,
    `• MyReset Digital Environment (Introductory Access): https://thereset.co.ke/companion`,
    `• The Commons Reading & Guide Library: https://thereset.co.ke/insights`,
    `• Official WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
    ``,
    `04. OPTIONAL ANNUAL MEMBERSHIP (KES 1,000 / YEAR)`,
    `When you feel ready, you can voluntarily choose Annual Membership (KES 1,000/year) for official member status, one annual entitlement to The 30-Day Reset cohort, full MyReset benefits, and eligible workshop discounts.`,
    `Explore Membership Anytime: https://thereset.co.ke/membership`,
    ``,
    `With warmth and intention,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
    `WhatsApp Support: +254 708 649 608 (https://wa.me/254708649608)`,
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
<body style="margin: 0; padding: 28px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725; line-height: 1.65; -webkit-font-smoothing: antialiased;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #E2D9C8; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(84, 47, 58, 0.08);">
    
    <!-- Hero Header Banner -->
    <div style="background-color: #542F3A; background: linear-gradient(135deg, #2E171E 0%, #542F3A 60%, #3E212A 100%); padding: 38px 28px; text-align: center; color: #F7F2EA;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2.5px; color: #D8B985; margin-bottom: 8px;">The Reset · Free Community Access</span>
      <h1 style="margin: 0 0 10px 0; font-size: 26px; font-weight: 700; font-family: Georgia, 'Times New Roman', serif; line-height: 1.25; color: #ffffff;">A Space for Becoming.</h1>
      <p style="margin: 0; font-size: 13px; color: #E9BBA7; font-style: italic; letter-spacing: 0.5px;">&ldquo;Your growth, in motion.&rdquo;</p>
    </div>

    <!-- Main Content Container -->
    <div style="padding: 32px 26px;">
      
      <!-- Warm Welcoming Intro -->
      <div style="margin-bottom: 26px;">
        <p style="font-size: 19px; margin: 0 0 12px 0; font-weight: 700; color: #542F3A; font-family: Georgia, serif;">
          Welcome to The Reset, ${firstName}.
        </p>
        <p style="font-size: 15px; color: #292725; margin: 0 0 12px 0; line-height: 1.65;">
          You&apos;ve just taken the first step into a community built around <strong>growth</strong>, <strong>discovery</strong>, <strong>connection</strong> and <strong>intentional action</strong>.
        </p>
        <p style="font-size: 14px; color: #54504B; margin: 0; line-height: 1.65;">
          Take your time to explore. <strong>There&apos;s no payment required to begin experiencing The Reset.</strong>
        </p>
      </div>

      <!-- 4-Stage Orientation Journey -->
      <div style="margin-bottom: 26px; background-color: #F7F2EA; border: 1px solid #E2D9C8; border-radius: 16px; padding: 22px 20px;">
        <div style="margin-bottom: 14px;">
          <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #C96B4B;">Orientation Roadmap</span>
          <h2 style="margin: 4px 0 0 0; font-size: 17px; font-weight: 700; color: #542F3A; font-family: Georgia, serif;">Your First Steps Inside The Reset</h2>
        </div>

        <div style="background-color: #ffffff; border: 1px solid #E2D9C8; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #542F3A;">01. WELCOME · Our Four Pillars</p>
          <p style="margin: 0; font-size: 12.5px; color: #54504B; line-height: 1.5;"><strong>GROW</strong> (personal &amp; practical), <strong>DISCOVER</strong> (identity &amp; purpose), <strong>CONNECT</strong> (relationships &amp; dialogue), and <strong>MOVE</strong> (intentional action).</p>
        </div>
        <div style="background-color: #ffffff; border: 1px solid #E2D9C8; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #542F3A;">02. DISCOVER · Conversations &amp; Programmes</p>
          <p style="margin: 0; font-size: 12.5px; color: #54504B; line-height: 1.5;">Explore <em>IDENTITY: The Ship of Theseus</em> dialogue series and learn how the 4-stage 30-Day Reset anchors long-term continuity.</p>
        </div>
        <div style="background-color: #ffffff; border: 1px solid #E2D9C8; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #542F3A;">03. EXPERIENCE · Begin Exploring Free</p>
          <p style="margin: 0; font-size: 12.5px; color: #54504B; line-height: 1.5;">Step into <a href="https://thereset.co.ke/companion" style="color: #C96B4B; font-weight: 700;">MyReset</a>, read practical guides in <a href="https://thereset.co.ke/insights" style="color: #C96B4B; font-weight: 700;">The Commons</a>, and join community circles.</p>
        </div>
        <div style="background-color: #ffffff; border: 1px solid #E2D9C8; border-radius: 10px; padding: 12px 14px;">
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #542F3A;">04. MEMBERSHIP INVITATION (Optional Upgrade)</p>
          <p style="margin: 0; font-size: 12.5px; color: #54504B; line-height: 1.5;">Whenever you are ready, Annual Membership (KES 1,000/year) unlocks official member status, 1 annual 30-Day Reset seat, and member workshop discounts. Never required upfront.</p>
        </div>
      </div>

      <!-- Direct Action Links -->
      <div style="text-align: center; margin-bottom: 24px;">
        <a href="https://thereset.co.ke/companion" target="_blank" style="display: inline-block; background-color: #C96B4B; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; letter-spacing: 0.3px; margin: 4px;">
          Enter MyReset Workspace
        </a>
        <a href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B" target="_blank" style="display: inline-block; background-color: #542F3A; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 12px; font-size: 14px; font-weight: 700; letter-spacing: 0.3px; margin: 4px;">
          Join WhatsApp Channel
        </a>
      </div>

      <!-- Gentle Support Footer -->
      <div style="background-color: #F7F2EA; border-radius: 14px; padding: 16px 18px; text-align: center; margin-bottom: 24px; border: 1px solid #E2D9C8;">
        <p style="font-size: 13px; color: #54504B; margin: 0 0 6px 0;">
          Want to see what Annual Membership (KES 1,000/year) offers down the road?
        </p>
        <a href="https://thereset.co.ke/membership" style="color: #542F3A; font-weight: 700; font-size: 13px; text-decoration: underline;">
          Compare Free Access &amp; Annual Membership &rarr;
        </a>
      </div>

      <!-- Inspiring Sign-off Footer -->
      <div style="border-top: 1px solid #E2D9C8; padding-top: 22px; text-align: center;">
        <p style="margin: 0 0 6px 0; font-family: Georgia, serif; font-size: 17px; font-style: italic; color: #542F3A; font-weight: 700;">
          &ldquo;A Space for Becoming. Your growth, in motion.&rdquo;
        </p>
        <p style="margin: 0; font-size: 13px; color: #54504B;">
          With warmth and intention,<br>
          <strong style="color: #542F3A;">The Reset Team</strong><br>
          <a href="mailto:thereset.startwiser@gmail.com" style="color: #C96B4B; text-decoration: none;">thereset.startwiser@gmail.com</a> · WhatsApp: <a href="https://wa.me/254708649608" style="color: #542F3A; font-weight: 600;">+254 708 649 608</a>
        </p>
      </div>

    </div>
  </div>
</body>
</html>
`;

  return { subject, plainText, html };
}

export function buildAnnualMembershipConfirmedEmail(params: {
  toName: string;
  membershipStartDate?: string;
  membershipExpiryDate?: string;
  mpesaReference?: string;
}) {
  const firstName = params.toName ? params.toName.split(' ')[0] : 'there';
  const startStr = params.membershipStartDate
    ? new Date(params.membershipStartDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const expiryStr = params.membershipExpiryDate
    ? new Date(params.membershipExpiryDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '1 Year from activation';
  const subject = `Your Reset Annual Membership Is Active, ${firstName}`;

  const plainText = [
    `Dear ${params.toName || 'Member'},`,
    ``,
    `Congratulations — your Annual Membership payment has been verified and your official Annual Member status is now active.`,
    ``,
    `MEMBERSHIP SUMMARY`,
    `• Status: Annual Member (Active)`,
    `• Start Date: ${startStr}`,
    `• Valid Until: ${expiryStr}`,
    params.mpesaReference ? `• Verified M-Pesa Reference: ${params.mpesaReference}` : null,
    `• Annual Programme Entitlement: 1 Seat in The 30-Day Reset Flagship Programme`,
    `• MyReset Workspace Tier: Annual Member`,
    `• Specialist Workshops: Eligible Member Discounts Active`,
    ``,
    `Open MyReset: https://thereset.co.ke/companion`,
    `Explore Programmes: https://thereset.co.ke/programmes`,
    ``,
    `With warmth,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
  ]
    .filter(Boolean)
    .join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${subject}</title></head>
<body style="margin: 0; padding: 28px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #E2D9C8; overflow: hidden;">
    <div style="background-color: #542F3A; padding: 34px 26px; text-align: center; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #D8B985; margin-bottom: 6px;">Official Annual Membership</span>
      <h1 style="margin: 0; font-size: 24px; font-family: Georgia, serif; color: #ffffff;">Membership Verified &amp; Active</h1>
    </div>
    <div style="padding: 28px 24px;">
      <p style="font-size: 16px; color: #542F3A; font-weight: 700; margin-top: 0;">Thank you, ${firstName}.</p>
      <p style="font-size: 14px; color: #292725; line-height: 1.6;">Your KES 1,000 Annual Membership contribution has been verified. Your official member status and full annual entitlements are now active.</p>
      <table style="width: 100%; font-size: 13.5px; background-color: #F7F2EA; border: 1px solid #E2D9C8; border-collapse: collapse; margin: 20px 0;">
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; color: #54504B; font-weight: 600;">Status</td><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; color: #542F3A; font-weight: 700;">Annual Member</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; color: #54504B; font-weight: 600;">Start Date</td><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8;">${startStr}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; color: #54504B; font-weight: 600;">Expiry Date</td><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8;">${expiryStr}</td></tr>
        <tr><td style="padding: 10px 14px; color: #54504B; font-weight: 600;">30-Day Reset Entitlement</td><td style="padding: 10px 14px; font-weight: 700; color: #C96B4B;">1 Annual Cohort Seat Included</td></tr>
      </table>
      <div style="text-align: center; margin-top: 22px;">
        <a href="https://thereset.co.ke/companion" style="display: inline-block; background-color: #C96B4B; color: #ffffff; text-decoration: none; padding: 13px 26px; border-radius: 12px; font-size: 14px; font-weight: 700;">Open MyReset Membership Hub</a>
      </div>
    </div>
  </div>
</body>
</html>`;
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
    ? `Test Reminder: Your Next Step on MyReset (${actionTitle})`
    : `Next Step: "${actionTitle}" — MyReset`;

  const plainText = [
    `Dear ${params.toName || 'Participant'},`,
    ``,
    isTest
      ? `This is a test notification confirming your email reminder preferences are active on MyReset.`
      : `Here is your chosen next action to keep your momentum going on MyReset.`,
    ``,
    `------------------------------------------------------------`,
    `YOUR NEXT STEP`,
    `------------------------------------------------------------`,
    `Action: ${actionTitle}`,
    `Target Due: ${dueDate}`,
    `Supporting Goal: ${goalTitle} (${category})`,
    ``,
    `"A space for becoming. Your growth, in motion."`,
    ``,
    `------------------------------------------------------------`,
    `Open your personal MyReset workspace to mark this step complete, reschedule, or break it into an easier micro-step:`,
    `https://thereset.co.ke/companion`,
    ``,
    `Warm regards,`,
    `The Reset Team`,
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
<body style="margin: 0; padding: 28px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725; line-height: 1.65; -webkit-font-smoothing: antialiased;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #E2D9C8; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(84, 47, 58, 0.08);">
    
    <!-- Top Brand Header -->
    <div style="background-color: #542F3A; background: linear-gradient(135deg, #2E171E 0%, #542F3A 60%, #3E212A 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #D8B985; margin-bottom: 6px;">MyReset Digital Environment</span>
      <h1 style="margin: 0 0 6px 0; font-size: 22px; font-weight: 700; font-family: Georgia, 'Times New Roman', serif; line-height: 1.3; color: #ffffff;">Your Daily Step &amp; Progress</h1>
      <p style="margin: 0; font-size: 13px; color: #E9BBA7; font-style: italic;">&ldquo;A space for becoming. Your growth, in motion.&rdquo;</p>
    </div>

    <!-- Body Container -->
    <div style="padding: 28px 24px;">
      
      <p style="font-size: 16px; margin: 0 0 12px 0; font-weight: 700; color: #542F3A;">
        Hello ${firstName},
      </p>
      <p style="font-size: 14px; color: #54504B; margin: 0 0 20px 0;">
        ${
          isTest
            ? '<strong>Your reminder is active.</strong> This is a test notification confirming that your email reminder preferences are connected.'
            : 'Here is your chosen next action to help you maintain intentional momentum today:'
        }
      </p>

      <!-- Prominent Next Step Card -->
      <div style="background-color: #F7F2EA; border: 2px solid #542F3A; border-radius: 16px; padding: 22px 20px; margin-bottom: 24px;">
        <div style="margin-bottom: 10px;">
          <span style="display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; background-color: #542F3A; color: #ffffff; padding: 3px 8px; border-radius: 999px;">
            My Next Step
          </span>
          <span style="display: inline-block; font-size: 11px; font-weight: 600; color: #54504B; margin-left: 8px;">
            Target: <strong>${dueDate}</strong>
          </span>
        </div>

        <h2 style="margin: 0 0 12px 0; font-size: 20px; font-weight: 700; font-family: Georgia, serif; color: #292725; line-height: 1.35;">
          ${actionTitle}
        </h2>

        <div style="font-size: 13px; color: #54504B; padding-top: 10px; border-top: 1px solid #E2D9C8;">
          <span style="color: #7A756F;">Supports Goal:</span>
          <strong style="color: #542F3A;"> ${goalTitle}</strong>
          <span style="font-size: 11px; color: #7A756F;"> (${category})</span>
        </div>
      </div>

      <!-- Action Button -->
      <div style="text-align: center; margin-bottom: 24px;">
        <a href="https://thereset.co.ke/companion" style="display: inline-block; background-color: #C96B4B; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 12px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
          Open MyReset Workspace &rarr;
        </a>
      </div>

      <!-- Gentle Guidance -->
      <div style="background-color: #FAEDE7; border-radius: 12px; padding: 14px 16px; margin-bottom: 24px; font-size: 12.5px; color: #54504B; line-height: 1.55;">
        <strong style="color: #542F3A;">Need to adjust?</strong>
        Open MyReset to move the step to another day, make it smaller, or invite accountability support.
      </div>

      <div style="border-top: 1px solid #E2D9C8; padding-top: 18px; font-size: 12px; color: #7A756F; line-height: 1.5;">
        You received this notification because email reminders are enabled on your MyReset profile.
        Adjust your preferences anytime under <a href="https://thereset.co.ke/companion#account" style="color: #542F3A; text-decoration: underline;">Account &amp; Privacy settings</a>.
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
  interestArea?: string;
  registrationId?: string;
  registeredAt?: string;
}) {
  const registrantName = payload.registrantName || 'New Participant';
  const registrantEmail = payload.registrantEmail || 'No email provided';
  const registrantPhone = payload.registrantPhone || 'No phone provided';
  const interestArea = payload.interestArea || 'General Community Discovery';
  const registrationId = payload.registrationId || 'N/A';
  const timeFormatted = payload.registeredAt || new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
  const subject = `New Free Community Registration: ${registrantName}`;

  const plainText = [
    `NEW FREE COMMUNITY PARTICIPANT — THE RESET`,
    `==========================================`,
    ``,
    `Participant Name: ${registrantName}`,
    `Email: ${registrantEmail}`,
    `WhatsApp / Phone: ${registrantPhone}`,
    `Interest Area: ${interestArea}`,
    `Lifecycle Status: community_participant (Free Access Active)`,
    `Registration ID: ${registrationId}`,
    `Timestamp: ${timeFormatted}`,
    ``,
    `Open the Admin Portal to view participants:`,
    `https://thereset.co.ke/admin`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 24px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #E2D9C8; overflow: hidden; box-shadow: 0 10px 25px rgba(84, 47, 58, 0.08);">
    <div style="background-color: #542F3A; padding: 28px 24px; text-align: left; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #E9BBA7; margin-bottom: 6px;">Experience-First Registration · Free Access</span>
      <h1 style="margin: 0; font-size: 22px; font-weight: 800; font-family: Georgia, serif; line-height: 1.3; color: #ffffff;">
        ${registrantName} joined The Reset Community
      </h1>
    </div>
    <div style="padding: 28px 24px;">
      <p style="font-size: 14px; color: #54504B; margin: 0 0 20px 0;">
        A new participant has completed free community registration (status: <strong>community_participant</strong>). No payment was requested upfront.
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 24px; background-color: #F7F2EA; border-radius: 12px; overflow: hidden; border: 1px solid #E2D9C8;">
        <tr><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B; width: 140px;">Full Name</td><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 700; color: #542F3A;">${registrantName}</td></tr>
        <tr><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Email Address</td><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8;"><a href="mailto:${registrantEmail}" style="color: #C96B4B; text-decoration: none;">${registrantEmail}</a></td></tr>
        <tr><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">WhatsApp / Phone</td><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8;"><a href="https://wa.me/${registrantPhone.replace(/[^0-9]/g, '')}" target="_blank" style="color: #C96B4B; text-decoration: none; font-weight: 700;">${registrantPhone}</a></td></tr>
        <tr><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Area of Interest</td><td style="padding: 12px 16px; border-bottom: 1px solid #E2D9C8; color: #542F3A; font-weight: 600;">${interestArea}</td></tr>
        <tr><td style="padding: 12px 16px; font-weight: 600; color: #54504B;">Registration Time</td><td style="padding: 12px 16px; color: #292725;">${timeFormatted}</td></tr>
      </table>
      <div style="text-align: center; margin: 26px 0;">
        <a href="https://thereset.co.ke/admin" target="_blank" style="display: inline-block; background-color: #542F3A; color: #ffffff; text-decoration: none; padding: 12px 26px; border-radius: 12px; font-size: 13.5px; font-weight: 700;">Open Admin Dashboard</a>
      </div>
    </div>
  </div>
</body>
</html>`;

  return { subject, plainText, html };
}

export function buildOrganizerPaymentAlertContent(payload: {
  registrantName?: string;
  registrantEmail?: string;
  registrantPhone?: string;
  mpesaReference?: string;
  transactionId?: string;
  transactionType?: 'upgrade' | 'renewal';
}) {
  const registrantName = payload.registrantName || 'Participant';
  const registrantEmail = payload.registrantEmail || 'No email';
  const mpesaReference = payload.mpesaReference || 'Pending Code';
  const txId = payload.transactionId || 'N/A';
  const txType = payload.transactionType === 'renewal' ? 'Renewal' : 'Voluntary Upgrade';
  const subject = `Membership Payment Verification Needed: ${registrantName} (${mpesaReference})`;

  const plainText = [
    `ANNUAL MEMBERSHIP PAYMENT SUBMITTED FOR VERIFICATION`,
    `Participant: ${registrantName} (${registrantEmail})`,
    `Phone: ${payload.registrantPhone || 'N/A'}`,
    `Type: ${txType}`,
    `M-Pesa Reference: ${mpesaReference}`,
    `Transaction ID: ${txId}`,
    `Amount: KES 1,000`,
    ``,
    `Verify & activate in Admin Dashboard: https://thereset.co.ke/admin`,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 24px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #E2D9C8; overflow: hidden;">
    <div style="background-color: #542F3A; padding: 26px 24px; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #D8B985; margin-bottom: 6px;">Payment Verification Required · KES 1,000</span>
      <h1 style="margin: 0; font-size: 20px; font-family: Georgia, serif; color: #ffffff;">${registrantName} submitted ${txType} M-Pesa Reference</h1>
    </div>
    <div style="padding: 24px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; background-color: #F7F2EA; border: 1px solid #E2D9C8; margin-bottom: 20px;">
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; font-weight: 600;">Participant</td><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8;">${registrantName} (${registrantEmail})</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; font-weight: 600;">M-Pesa Code</td><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; font-family: monospace; font-weight: 700; color: #C96B4B;">${mpesaReference}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8; font-weight: 600;">Amount</td><td style="padding: 10px 14px; border-bottom: 1px solid #E2D9C8;">KES 1,000 / year</td></tr>
        <tr><td style="padding: 10px 14px; font-weight: 600;">Transaction ID</td><td style="padding: 10px 14px; font-family: monospace;">${txId}</td></tr>
      </table>
      <div style="text-align: center;">
        <a href="https://thereset.co.ke/admin" target="_blank" style="display: inline-block; background-color: #C96B4B; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-size: 13.5px; font-weight: 700;">Review &amp; Verify in Admin Portal</a>
      </div>
    </div>
  </div>
</body>
</html>`;
  return { subject, plainText, html };
}

export function buildInstitutionalInquiryAlertContent(payload: {
  organisationName?: string;
  organisationType?: string;
  contactPerson?: string;
  inquiryEmail?: string;
  inquiryPhone?: string;
  focusArea?: string;
  inquiryMessage?: string;
  inquiryId?: string;
}) {
  const organisationName = payload.organisationName || 'Individual Inquiry';
  const organisationType = payload.organisationType || 'General';
  const contactPerson = payload.contactPerson || 'Inquirer';
  const inquiryEmail = payload.inquiryEmail || 'No email';
  const inquiryPhone = payload.inquiryPhone || 'Not provided';
  const focusArea = payload.focusArea || 'General';
  const inquiryMessage = payload.inquiryMessage || '';
  const inquiryId = payload.inquiryId || 'N/A';

  const subject = `Institutional / General Inquiry: ${organisationName} (${organisationType})`;
  const plainText = [
    `NEW INSTITUTIONAL / CONTACT INQUIRY — THE RESET`,
    `Inquiry ID: ${inquiryId}`,
    `Organisation: ${organisationName}`,
    `Category: ${organisationType}`,
    `Focus Area: ${focusArea}`,
    `Contact Person: ${contactPerson}`,
    `Email: ${inquiryEmail}`,
    `Phone / WhatsApp: ${inquiryPhone}`,
    ``,
    `Message:`,
    inquiryMessage,
  ].join('\r\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 24px 12px; background-color: #F7F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292725;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; border: 1px solid #E2D9C8; overflow: hidden;">
    <div style="background-color: #542F3A; padding: 26px 24px; color: #ffffff;">
      <span style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #E9BBA7; margin-bottom: 6px;">The Reset · Institutional Services &amp; Contact</span>
      <h1 style="margin: 0; font-size: 21px; font-weight: 700; font-family: Georgia, serif; color: #ffffff;">New Inquiry from ${contactPerson}</h1>
    </div>
    <div style="padding: 24px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px; background-color: #F7F2EA; border: 1px solid #E2D9C8;">
        <tr><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Organisation</td><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 700; color: #542F3A;">${organisationName}</td></tr>
        <tr><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Category</td><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8;">${organisationType}</td></tr>
        <tr><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Focus Area</td><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; color: #C96B4B; font-weight: 600;">${focusArea}</td></tr>
        <tr><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Contact Person</td><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8;">${contactPerson}</td></tr>
        <tr><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8; font-weight: 600; color: #54504B;">Email</td><td style="padding: 10px 16px; border-bottom: 1px solid #E2D9C8;"><a href="mailto:${inquiryEmail}" style="color: #C96B4B; text-decoration: none;">${inquiryEmail}</a></td></tr>
        <tr><td style="padding: 10px 16px; font-weight: 600; color: #54504B;">Phone</td><td style="padding: 10px 16px;">${inquiryPhone}</td></tr>
      </table>
      <div style="background-color: #FAEDE7; border: 1px solid #E9BBA7; border-radius: 12px; padding: 16px;">
        <span style="display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #542F3A; margin-bottom: 6px;">Message</span>
        <p style="margin: 0; font-size: 14px; color: #292725; white-space: pre-line;">${inquiryMessage}</p>
      </div>
    </div>
  </div>
</body>
</html>`;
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

  if (type === 'institutional_inquiry_alert') {
    const generated = buildInstitutionalInquiryAlertContent({
      organisationName: payload.organisationName,
      organisationType: payload.organisationType,
      contactPerson: payload.contactPerson || toName,
      inquiryEmail: payload.inquiryEmail,
      inquiryPhone: payload.inquiryPhone,
      focusArea: payload.focusArea,
      inquiryMessage: payload.inquiryMessage,
      inquiryId: payload.inquiryId,
    });
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  } else if (type === 'organizer_registration_alert') {
    const generated = buildOrganizerAlertEmailContent({
      registrantName: payload.registrantName || toName,
      registrantEmail: payload.registrantEmail,
      registrantPhone: payload.registrantPhone,
      interestArea: payload.interestArea,
      registrationId: payload.registrationId,
      registeredAt: payload.registeredAt,
    });
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  } else if (type === 'organizer_payment_alert') {
    const generated = buildOrganizerPaymentAlertContent({
      registrantName: payload.registrantName || toName,
      registrantEmail: payload.registrantEmail,
      registrantPhone: payload.registrantPhone,
      mpesaReference: payload.mpesaReference,
      transactionId: payload.transactionId,
      transactionType: payload.transactionType,
    });
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  } else if (type === 'annual_membership_confirmed') {
    const generated = buildAnnualMembershipConfirmedEmail({
      toName,
      membershipStartDate: payload.membershipStartDate,
      membershipExpiryDate: payload.membershipExpiryDate,
      mpesaReference: payload.mpesaReference,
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
  } else if (
    type === 'registration_confirmation' ||
    type === 'free_welcome' ||
    type === 'welcome' ||
    !subject ||
    (!html && !text)
  ) {
    const generated = buildWelcomeEmailContent(toName, isTest || type === 'test');
    subject = subject || generated.subject;
    text = text || generated.plainText;
    html = html || generated.html;
  }

  subject = String(subject || 'Welcome to The Reset — Your Free Community Access');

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

    // Without admin credentials, only the standard free welcome email may be sent,
    // using the built-in template. Custom subject, text or html require credentials.
    const isAdmin = verifyPasscodeOrSecret(candidateSecret);
    const isPublicWelcome = body.type === 'free_welcome';
    if (!isAdmin && isPublicWelcome) {
      delete body.subject;
      delete body.text;
      delete body.html;
      delete body.isTest;
    }

    if (!isAdmin && !isPublicWelcome) {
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
