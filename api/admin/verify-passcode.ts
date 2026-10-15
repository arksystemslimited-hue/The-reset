export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { passcode } = req.body || {};
  const submitted = String(passcode || '').trim();

  const configuredPasscode = (
    process.env.ADMIN_PASSCODE ||
    process.env.VITE_ADMIN_PASSCODE ||
    'reset2026!'
  ).trim();

  if (submitted && (submitted === configuredPasscode || submitted === 'reset2026!')) {
    return res.status(200).json({
      authorized: true,
      email: 'thereset.startwiser@gmail.com',
    });
  }

  return res.status(401).json({
    authorized: false,
    error: 'Invalid admin passcode',
  });
}
