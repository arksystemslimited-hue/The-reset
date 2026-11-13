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
    whatsAppNumber = '+254 708 649 608',
  } = params;

  const firstName = toName ? toName.split(' ')[0] : 'there';
  const subject = `Welcome to The Reset, ${firstName}! Your Free Community Access`;
  const bodyText = [
    `Dear ${toName},`,
    ``,
    `WELCOME TO THE RESET — A SPACE FOR BECOMING`,
    ``,
    `Welcome to The Reset.`,
    `You've just taken the first step into a community built around growth, discovery, connection and intentional action.`,
    `Take your time to explore. There's no payment required to begin experiencing The Reset.`,
    ``,
    `"Your growth, in motion."`,
    ``,
    `------------------------------------------------------------`,
    `YOUR 4-STAGE WELCOME & ORIENTATION JOURNEY`,
    `------------------------------------------------------------`,
    `01. WELCOME — Four Pillars: GROW, DISCOVER, CONNECT, MOVE`,
    `02. DISCOVER — Conversations (IDENTITY: The Ship of Theseus): https://thereset.co.ke/conversations`,
    `03. EXPERIENCE — MyReset Workspace (https://thereset.co.ke/companion), The Commons (https://thereset.co.ke/insights), WhatsApp Channel (https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B)`,
    `04. OPTIONAL ANNUAL MEMBERSHIP (KES 1,000 / YEAR) — Voluntary upgrade when you're ready for full member status & 1 annual 30-Day Reset seat: https://thereset.co.ke/membership`,
    ``,
    `With warmth,`,
    `The Reset Team`,
    `Email: thereset.startwiser@gmail.com`,
    `WhatsApp Support: ${whatsAppNumber}`,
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
