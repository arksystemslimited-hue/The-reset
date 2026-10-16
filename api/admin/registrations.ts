import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

export default async function handler(req: any, res: any) {
  try {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      if (typeof res.status === 'function') {
        return res.status(200).end();
      }
      res.statusCode = 200;
      return res.end();
    }

    let list: any[] = [];
    try {
      if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
        list = JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
      }
    } catch {}

    // Return latest first
    return res.status(200).json({
      success: true,
      registrations: Array.isArray(list) ? list.reverse() : [],
    });
  } catch (err: any) {
    console.error('Error in /api/admin/registrations:', err);
    return res.status(500).json({
      success: false,
      registrations: [],
      error: err?.message,
    });
  }
}
