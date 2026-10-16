import fs from 'fs';
import path from 'path';
import {
  sendWelcomeEmailDirect,
  sendOrganizerNotificationDirect,
  getMailConfig,
} from './_mail';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';

function getStoredRegistrations(): any[] {
  try {
    if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
      return JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
    }
  } catch {}
  return [];
}

function saveRegistrationToTmp(record: any) {
  try {
    const list = getStoredRegistrations();
    list.push(record);
    fs.writeFileSync(TMP_REGISTRATIONS_FILE, JSON.stringify(list, null, 2));
  } catch (err) {
    console.warn('Failed to persist to /tmp:', err);
  }
}

export default async function handler(req: any, res: any) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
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
    const { name, email, phone } = req.body || {};

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedPhone = String(phone).trim();
    const timestamp = new Date().toISOString();
    const registrationId = 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    // Check mail configuration
    const mailConfig = getMailConfig();

    // Send Welcome Email to participant
    const emailResult = await sendWelcomeEmailDirect({
      toEmail: trimmedEmail,
      toName: trimmedName,
    });

    const emailSent = emailResult.success;

    // Send instant alert to organizer inbox
    if (emailSent || mailConfig.hasAppPassword) {
      sendOrganizerNotificationDirect({
        id: registrationId,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        timestamp,
      }).catch(() => {});
    }

    // Persist registration
    const record = {
      id: registrationId,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      createdAt: timestamp,
      emailDispatched: emailSent,
    };
    saveRegistrationToTmp(record);

    return res.status(200).json({
      success: true,
      registrationId,
      emailSent,
      emailMessageId: emailResult.messageId || null,
      emailError: emailResult.error || null,
      diagnostics: {
        hasAppPasswordConfigured: mailConfig.hasAppPassword,
        senderUser: mailConfig.user,
      },
    });
  } catch (err: any) {
    console.error('Unhandled Vercel /api/register error:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Server error' });
  }
}
