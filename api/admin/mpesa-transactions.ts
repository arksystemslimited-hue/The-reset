import { getStoredTransactions, getMpesaConfig } from '../mpesa/_daraja';
import { verifyPasscodeOrSecret } from '../_mail';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const transactions = getStoredTransactions();
  const config = getMpesaConfig();

  return res.status(200).json({
    success: true,
    transactions,
    config: {
      hasCredentials: config.hasCredentials,
      shortcode: config.shortcode,
      env: config.env,
    },
  });
}
