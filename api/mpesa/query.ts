import { getTransactionById, getMpesaConfig } from './_daraja';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const checkoutRequestId =
    (req.query?.checkoutRequestId as string) ||
    (req.body?.checkoutRequestId as string);

  if (!checkoutRequestId) {
    return res.status(400).json({ error: 'checkoutRequestId is required' });
  }

  const transaction = getTransactionById(checkoutRequestId);
  if (!transaction) {
    return res.status(404).json({
      status: 'NOT_FOUND',
      message: 'Transaction not found for this checkout ID',
    });
  }

  return res.status(200).json({
    status: transaction.status,
    checkoutRequestId: transaction.checkoutRequestId,
    phone: transaction.displayPhone,
    amount: transaction.amount,
    receiptNumber: transaction.mpesaReceiptNumber || null,
    isLiveDaraja: transaction.isLiveDaraja,
    updatedAt: transaction.updatedAt,
  });
}
