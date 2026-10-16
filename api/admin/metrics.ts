import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';
const TMP_VIEWS_FILE = '/tmp/thereset_views.json';
const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';

function getRegistrations(): any[] {
  try {
    if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
      return JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
    }
  } catch {}
  return [];
}

function getTotalViews(): number {
  try {
    if (fs.existsSync(TMP_VIEWS_FILE)) {
      const data = JSON.parse(fs.readFileSync(TMP_VIEWS_FILE, 'utf-8'));
      return data.views || 0;
    }
  } catch {}
  return 0;
}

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

    const registrations = getRegistrations();
    const regCount = registrations.length;
    const recordedViews = getTotalViews();
    const totalViews = Math.max(recordedViews, regCount);
    const conversionRate = totalViews > 0 ? Number(((regCount / totalViews) * 100).toFixed(1)) : 0;
    const estimatedRevenue = regCount * 1000;

    const rawUser = (process.env.GMAIL_USER || DEFAULT_ORGANIZER_EMAIL).trim();
    const user = rawUser.replace(/^["']|["']$/g, '').trim();
    const rawPass = (process.env.GMAIL_APP_PASSWORD || '').trim().replace(/^["']|["']$/g, '').replace(/\s+/g, '');
    const hasAppPassword = Boolean(rawPass.length >= 8);
    const hasAccessToken = Boolean((process.env.GMAIL_ACCESS_TOKEN || '').trim().length > 10);

    return res.status(200).json({
      totalViews,
      totalRegistrations: regCount,
      conversionRate,
      estimatedRevenue,
      emailConnected: hasAppPassword || hasAccessToken,
      hasAppPassword,
      organizerEmail: user,
      lastRegistration: registrations.length > 0 ? registrations[registrations.length - 1].createdAt : null,
    });
  } catch (err: any) {
    console.error('Error in /api/admin/metrics:', err);
    return res.status(500).json({
      totalViews: 0,
      totalRegistrations: 0,
      conversionRate: 0,
      estimatedRevenue: 0,
      emailConnected: false,
      hasAppPassword: false,
      organizerEmail: 'thereset.startwiser@gmail.com',
      lastRegistration: null,
      error: err?.message,
    });
  }
}
