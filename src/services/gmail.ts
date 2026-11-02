import { getCachedAccessToken } from './firebaseAuth';

export interface SendWelcomeEmailParams {
  toEmail: string;
  toName: string;
  startDate?: string;
  duration?: string;
  amount?: string;
  paybill?: string;
  accountNo?: string;
  whatsAppNumber?: string;
}

function base64UrlEncode(str: string): string {
  // Use UTF-8 safe encoding
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function sendWelcomeEmail(params: SendWelcomeEmailParams): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  const token = getCachedAccessToken();
  if (!token) {
    return {
      success: false,
      error: 'Gmail access token is not active in memory. Please authorize with thereset.startwiser@gmail.com.',
    };
  }

  const {
    toEmail,
    toName,
    startDate = '15 November 2026',
    duration = '30 days',
    amount = 'KSh 1,000',
    paybill = '542542',
    accountNo = '02407742106150',
    whatsAppNumber = '+254 722 161 957',
  } = params;

  const firstName = toName ? toName.split(' ')[0] : 'there';
  const subject = `✨ Welcome to The Reset, ${firstName}! Your 30-Day Guided Journey Starts Nov 15`;
  const bodyText = [
    `Dear ${toName},`,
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
    `• Starts: ${startDate}`,
    `• Duration: ${duration}`,
    `• Format: Virtual / Online (Accessible from anywhere via phone or laptop)`,
    `• Investment: ${amount} (Inclusive of the participant workbook)`,
    ``,
    `------------------------------------------------------------`,
    `💳 STEP 2: CONFIRM YOUR ENROLLMENT VIA M-PESA PAYBILL`,
    `------------------------------------------------------------`,
    `Your spot is tentatively reserved. To confirm your enrollment and receive early workbook access, please complete your ${amount} payment:`,
    ``,
    `• Paybill (Business No): ${paybill}`,
    `• Account Number: ${accountNo}`,
    `• Amount: ${amount}`,
    ``,
    `Once you complete payment, please forward your M-Pesa confirmation message or drop us a quick text on WhatsApp:`,
    `👉 WhatsApp Line: ${whatsAppNumber} (https://wa.me/254722161957)`,
    ``,
    `------------------------------------------------------------`,
    `📢 STEP 3: JOIN THE RESET WHATSAPP CHANNEL`,
    `------------------------------------------------------------`,
    `Stay connected and inspired! Receive daily morning reflection prompts, gathering reminders, and cohort updates directly on WhatsApp:`,
    `👉 Official WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
    ``,
    `We can't wait to walk this intentional journey with you. Get ready for a month of breakthrough clarity, deep alignment, and purposeful action!`,
    ``,
    `With warmth, energy, and excitement,`,
    `The Reset Team`,
    `Email: thereset.startwiser@gmail.com`,
    `WhatsApp Line: ${whatsAppNumber}`,
    `Official WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
  ].join('\r\n');

  const rfc2822 = [
    `To: =?UTF-8?B?${btoa(encodeURIComponent(toName).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16))))}?= <${toEmail}>`,
    `Subject: =?UTF-8?B?${btoa(encodeURIComponent(subject).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16))))}?=`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 7bit`,
    ``,
    bodyText,
  ].join('\r\n');

  const encodedEmail = base64UrlEncode(rfc2822);

  try {
    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: encodedEmail,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errDetail = errData.error?.message || response.statusText;
      return {
        success: false,
        error: `Gmail API responded with error: ${errDetail}`,
      };
    }

    const data = await response.json();
    return {
      success: true,
      messageId: data.id,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error during Gmail send';
    return {
      success: false,
      error: message,
    };
  }
}
