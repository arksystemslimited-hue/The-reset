import { initiateStkPush, formatKenyaPhone, getMpesaConfig } from './_daraja';

export default async function handler(req: any, res: any) {
  // CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    const { phone, name, email, amount = 1000, accountReference = 'TheReset' } = body || {};

    if (!phone) {
      return res.status(400).json({
        success: false,
        error: 'Mobile phone number is required to send M-Pesa prompt.',
      });
    }

    const host = req.headers?.host ? `https://${req.headers.host}` : undefined;
    const result = await initiateStkPush({
      phone: String(phone).trim(),
      name: name ? String(name).trim() : 'Participant',
      email: email ? String(email).trim() : undefined,
      amount: Number(amount) || 1000,
      accountReference: String(accountReference).trim() || 'TheReset',
      appUrl: host || process.env.APP_URL,
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error || 'Failed to dispatch M-Pesa payment prompt.',
      });
    }

    const config = getMpesaConfig();

    return res.status(200).json({
      success: true,
      checkoutRequestId: result.checkoutRequestId,
      customerMessage: result.customerMessage,
      formattedPhone: result.formattedPhone,
      displayPhone: result.displayPhone,
      isLiveDaraja: result.isLiveDaraja,
      environment: config.env,
      instructions: `Please check ${result.displayPhone} and enter your M-Pesa PIN on the prompt.`,
    });
  } catch (err: any) {
    console.error('Unhandled STK push error:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error initiating M-Pesa prompt',
    });
  }
}
