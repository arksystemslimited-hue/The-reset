import fs from 'fs';
import { getMailConfig } from '../_mail';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';
const TMP_VIEWS_FILE = '/tmp/thereset_views.json';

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
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const registrations = getRegistrations();
  const regCount = registrations.length;
  const recordedViews = getTotalViews();
  const totalViews = Math.max(recordedViews, regCount);
  const conversionRate = totalViews > 0 ? Number(((regCount / totalViews) * 100).toFixed(1)) : 0;
  const estimatedRevenue = regCount * 1000;

  const mailConfig = getMailConfig();

  res.status(200).json({
    totalViews,
    totalRegistrations: regCount,
    conversionRate,
    estimatedRevenue,
    emailConnected: mailConfig.hasAppPassword || mailConfig.hasAccessToken,
    hasAppPassword: mailConfig.hasAppPassword,
    organizerEmail: mailConfig.user,
    lastRegistration: registrations.length > 0 ? registrations[registrations.length - 1].createdAt : null,
  });
}
