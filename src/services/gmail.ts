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

  const subject = 'Welcome to The Reset — Your 30-Day Guided Journey';
  const bodyText = [
    `Dear ${toName},`,
    ``,
    `Thank you for reserving your spot for The Reset — a guided 30-day experience to reflect on your year, gain clarity, realign priorities, and prepare for the year ahead.`,
    ``,
    `Key Details:`,
    `• Starts: ${startDate}`,
    `• Duration: ${duration}`,
    `• Format: Virtual / Online`,
    `• Investment: ${amount} (includes the participant workbook)`,
    ``,
    `Next Step — Payment via M-Pesa:`,
    `To confirm and secure your spot, please complete payment:`,
    `• Paybill: ${paybill}`,
    `• Account Number: ${accountNo}`,
    `• Amount: ${amount}`,
    ``,
    `Please note that your spot is confirmed once payment has been verified.`,
    ``,
    `Have questions or need to send your confirmation message?`,
    `Reach us directly on WhatsApp at ${whatsAppNumber}.`,
    ``,
    `"Don't start over. Start wiser."`,
    ``,
    `Warm regards,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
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
