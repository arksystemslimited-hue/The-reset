import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  let list: any[] = [];
  try {
    if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
      list = JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
    }
  } catch {}

  // Return latest first
  res.status(200).json({
    success: true,
    registrations: list.reverse(),
  });
}
