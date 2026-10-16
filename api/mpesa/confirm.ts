import { confirmMpesaPayment } from './_daraja';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { checkoutRequestId, mpesaReceiptNumber } = req.body || {};

    if (!checkoutRequestId) {
      return res.status(400).json({ error: 'checkoutRequestId is required' });
    }

    const result = await confirmMpesaPayment({
      checkoutRequestId,
      mpesaReceiptNumber,
    });

    return res.status(200).json({
      success: true,
      status: 'SUCCESS',
      receiptNumber: result.receiptNumber,
      transaction: result.transaction,
      message: 'M-Pesa payment confirmed successfully.',
    });
  } catch (err: any) {
    console.error('M-Pesa confirmation error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Server error' });
  }
}
