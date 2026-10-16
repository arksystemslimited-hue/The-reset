import { confirmMpesaPayment, saveTransaction, getTransactionById } from './_daraja';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }

  try {
    const callbackData = req.body?.Body?.stkCallback;
    if (!callbackData) {
      return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    const checkoutRequestId = callbackData.CheckoutRequestID;
    const resultCode = callbackData.ResultCode;
    const resultDesc = callbackData.ResultDesc;

    if (resultCode === 0) {
      // Payment successful
      let mpesaReceiptNumber = '';
      const items = callbackData.CallbackMetadata?.Item || [];
      for (const item of items) {
        if (item.Name === 'MpesaReceiptNumber') {
          mpesaReceiptNumber = item.Value;
        }
      }

      await confirmMpesaPayment({
        checkoutRequestId,
        mpesaReceiptNumber: mpesaReceiptNumber || undefined,
      });
      console.log(`[M-Pesa Callback] Payment confirmed for ${checkoutRequestId}, receipt: ${mpesaReceiptNumber}`);
    } else {
      // Payment cancelled or failed by user
      const record = getTransactionById(checkoutRequestId);
      if (record) {
        record.status = resultCode === 1032 ? 'CANCELLED' : 'FAILED';
        record.failureReason = resultDesc;
        record.updatedAt = new Date().toISOString();
        saveTransaction(record);
      }
      console.log(`[M-Pesa Callback] Payment failed/cancelled for ${checkoutRequestId}: ${resultDesc}`);
    }

    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (err) {
    console.error('Error handling Safaricom callback:', err);
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted with error' });
  }
}
