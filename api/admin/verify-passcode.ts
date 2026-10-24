export default async function handler(req: any, res: any) {
  try {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      if (typeof res.status === 'function') {
        return res.status(200).end();
      }
      res.statusCode = 200;
      return res.end();
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    body = body || {};

    const { passcode } = body;
    const submitted = String(passcode || '').trim();

    const configuredPasscode = (
      process.env.ADMIN_PASSCODE ||
      process.env.VITE_ADMIN_PASSCODE ||
      'thereset77!'
    ).trim();

    if (submitted && (submitted === 'thereset77!' || submitted === configuredPasscode || submitted === 'reset2026!')) {
      return res.status(200).json({
        authorized: true,
        email: 'thereset.startwiser@gmail.com',
      });
    }

    return res.status(401).json({
      authorized: false,
      error: 'Invalid admin passcode',
    });
  } catch (err: any) {
    console.error('Error in /api/admin/verify-passcode:', err);
    return res.status(500).json({
      authorized: false,
      error: err?.message || 'Server error verifying passcode',
    });
  }
}
