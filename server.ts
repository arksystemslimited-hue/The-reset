import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { sendTransactionalEmail, getMailConfig, verifyPasscodeOrSecret } from './api/send-email.ts';
import { injectSeoMetadataAsync, resolveArticleForSeo } from './server-seo.ts';
import { renderOgCardPng, ShareCardPayload } from './server-og.ts';
import { getOrCapturePageSnapshot, invalidateSnapshotCache } from './server-snapshot.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const TARGET_ORGANIZER_EMAIL = process.env.GMAIL_USER || 'thereset.startwiser@gmail.com';
const AUTHORIZED_ADMIN_EMAILS = new Set([
  TARGET_ORGANIZER_EMAIL.toLowerCase(),
  'thereset.startwiser@gmail.com',
  'arksystemslimited@gmail.com',
]);

// Load Firebase applet config for Firestore REST persistence across all environments
let FIREBASE_REST_CONFIG: { projectId: string; firestoreDatabaseId: string; apiKey: string } | null = null;
try {
  const fbCfgPath = path.join(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(fbCfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(fbCfgPath, 'utf-8'));
    if (parsed?.projectId && parsed?.apiKey) {
      FIREBASE_REST_CONFIG = {
        projectId: String(parsed.projectId),
        firestoreDatabaseId: String(parsed.firestoreDatabaseId || '(default)'),
        apiKey: String(parsed.apiKey),
      };
    }
  }
} catch (cfgErr) {
  console.warn('Could not load firebase-applet-config.json:', cfgErr);
}

app.use(express.json());

// Ensure data directory exists
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const REGISTRATIONS_FILE = path.join(DATA_DIR, 'registrations.json');
const PAYMENT_TRANSACTIONS_FILE = path.join(DATA_DIR, 'payment_transactions.json');
const SERVER_AUTH_FILE = path.join(DATA_DIR, 'server_auth.json');
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'admin_audit_logs.json');
const ARTICLES_FILE = path.join(DATA_DIR, 'articles.json');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
const INSTITUTIONAL_INQUIRIES_FILE = path.join(DATA_DIR, 'institutional_inquiries.json');

// Initialize files if not existing
if (!fs.existsSync(REGISTRATIONS_FILE)) {
  fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(PAYMENT_TRANSACTIONS_FILE)) {
  fs.writeFileSync(PAYMENT_TRANSACTIONS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(INSTITUTIONAL_INQUIRIES_FILE)) {
  fs.writeFileSync(INSTITUTIONAL_INQUIRIES_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(SERVER_AUTH_FILE)) {
  fs.writeFileSync(
    SERVER_AUTH_FILE,
    JSON.stringify({
      email: TARGET_ORGANIZER_EMAIL,
      accessToken: null,
      savedAt: null,
    }, null, 2)
  );
}

if (!fs.existsSync(ANALYTICS_FILE)) {
  fs.writeFileSync(
    ANALYTICS_FILE,
    JSON.stringify({
      totalViews: 0,
      daily: {},
    }, null, 2)
  );
}

if (!fs.existsSync(AUDIT_LOGS_FILE)) {
  fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(ARTICLES_FILE)) {
  fs.writeFileSync(ARTICLES_FILE, JSON.stringify([], null, 2));
}

if (!fs.existsSync(SUBMISSIONS_FILE)) {
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify([], null, 2));
}

// Helpers
function getSavedServerAuth(): { email: string; accessToken: string | null; savedAt: string | null } {
  try {
    const content = fs.readFileSync(SERVER_AUTH_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { email: TARGET_ORGANIZER_EMAIL, accessToken: null, savedAt: null };
  }
}

function saveServerAuth(token: string, email?: string) {
  const data = {
    email: email || TARGET_ORGANIZER_EMAIL,
    accessToken: token,
    savedAt: new Date().toISOString(),
  };
  fs.writeFileSync(SERVER_AUTH_FILE, JSON.stringify(data, null, 2));
}

function getAnalyticsData(): { totalViews: number; daily: Record<string, number> } {
  try {
    const content = fs.readFileSync(ANALYTICS_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { totalViews: 0, daily: {} };
  }
}

function recordPageView() {
  try {
    const data = getAnalyticsData();
    data.totalViews = (data.totalViews || 0) + 1;
    const today = new Date().toISOString().split('T')[0];
    data.daily[today] = (data.daily[today] || 0) + 1;
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2));
    return data.totalViews;
  } catch (err) {
    console.error('Failed to log page view:', err);
    return 0;
  }
}

function base64UrlEncode(str: string): string {
  const buffer = Buffer.from(str, 'utf-8');
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function readJsonArray(filePath: string): any[] {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {}
  return [];
}

function writeJsonArray(filePath: string, data: any[]) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function computeEffectiveStatus(record: any): string {
  const baseStatus = record?.status || 'community_participant';
  if (baseStatus === 'annual_member' && record?.membershipExpiryDate) {
    const expiryMs = new Date(record.membershipExpiryDate).getTime();
    if (!Number.isNaN(expiryMs) && expiryMs < Date.now()) {
      return 'membership_expired';
    }
  }
  return baseStatus;
}

function toFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

function fromFirestoreFields(fields: Record<string, any> | undefined): Record<string, any> {
  if (!fields) return {};
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (!v || typeof v !== 'object') continue;
    if ('stringValue' in v) out[k] = v.stringValue;
    else if ('booleanValue' in v) out[k] = Boolean(v.booleanValue);
    else if ('integerValue' in v) out[k] = Number(v.integerValue);
    else if ('doubleValue' in v) out[k] = Number(v.doubleValue);
    else if ('nullValue' in v) out[k] = null;
    else if ('timestampValue' in v) out[k] = v.timestampValue;
  }
  return out;
}

async function createFirestoreDoc(collectionName: string, docId: string, plainObj: Record<string, any>): Promise<boolean> {
  if (!FIREBASE_REST_CONFIG) return false;
  const { projectId, firestoreDatabaseId, apiKey } = FIREBASE_REST_CONFIG;
  const cleanId = String(docId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (!cleanId) return false;

  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(plainObj)) {
    fields[k] = toFirestoreValue(v);
  }

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/${encodeURIComponent(collectionName)}?documentId=${encodeURIComponent(cleanId)}&key=${encodeURIComponent(apiKey)}`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
      signal: AbortSignal.timeout(4500),
    });
    if (resp.ok || resp.status === 409) {
      return true;
    }
    const errText = await resp.text().catch(() => '');
    console.warn(`Firestore REST create ${collectionName}/${cleanId} returned ${resp.status}:`, errText.slice(0, 200));
    return false;
  } catch (err: any) {
    console.warn(`Firestore REST create ${collectionName}/${cleanId} notice:`, err?.message);
    return false;
  }
}

async function queryFirestoreWithToken(collectionName: string, bearerToken: string): Promise<any[]> {
  if (!FIREBASE_REST_CONFIG || !bearerToken || bearerToken.split('.').length !== 3) return [];
  const { projectId, firestoreDatabaseId, apiKey } = FIREBASE_REST_CONFIG;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents:runQuery?key=${encodeURIComponent(apiKey)}`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: collectionName }],
        },
      }),
      signal: AbortSignal.timeout(4500),
    });
    if (!resp.ok) return [];
    const rows = (await resp.json()) as any[];
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r) => r?.document?.fields)
      .map((r) => {
        const docName = String(r.document.name || '');
        const docId = docName.split('/').pop() || '';
        return {
          id: docId,
          ...fromFirestoreFields(r.document.fields),
        };
      });
  } catch {
    return [];
  }
}

function buildFirestoreRegistrationPayload(rec: any, source = 'server_api') {
  const now = new Date().toISOString();
  const cleanEmail = String(rec.email || '').trim().slice(0, 160);
  return {
    id: String(rec.id || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
    name: String(rec.name || cleanEmail.split('@')[0] || 'Participant').trim().slice(0, 120),
    email: cleanEmail,
    normalizedEmail: cleanEmail.toLowerCase().slice(0, 160),
    phone: String(rec.phone || '').trim().slice(0, 40),
    interestArea: String(rec.interestArea || '').trim().slice(0, 160),
    consentAccepted: true,
    consentTimestamp: String(rec.consentTimestamp || rec.createdAt || now).slice(0, 64),
    registrationStatus: 'registered',
    communityAccessActive: rec.communityAccessActive !== false,
    status: rec.status === 'pending_payment' ? 'pending_payment' : 'community_participant',
    membershipStartDate: null,
    membershipExpiryDate: null,
    emailDispatched: Boolean(rec.emailDispatched),
    createdAt: String(rec.createdAt || now).slice(0, 64),
    updatedAt: String(rec.updatedAt || now).slice(0, 64),
    source: String(source).slice(0, 40),
  };
}

async function sendWelcomeEmailServer(params: {
  toEmail: string;
  toName: string;
}): Promise<{ success: boolean; error?: string }> {
  const { toEmail, toName } = params;
  const subject = 'Welcome to The Reset — A Space for Becoming';
  const bodyText = [
    `Dear ${toName},`,
    ``,
    `Welcome to The Reset.`,
    `You've just taken the first step into a community built around growth, discovery, connection and intentional action.`,
    `Take your time to explore. There's no payment required to begin experiencing The Reset.`,
    ``,
    `Your 4-Stage Orientation Journey:`,
    `1. Welcome — Explore our four pillars: GROW, DISCOVER, CONNECT, and MOVE`,
    `2. Discover — Join open conversations such as IDENTITY: The Ship of Theseus (https://thereset.co.ke/conversations)`,
    `3. Experience — Enter MyReset workspace (https://thereset.co.ke/companion) and browse The Commons (https://thereset.co.ke/insights)`,
    `4. Optional Annual Membership (KES 1,000/year) — Available whenever you feel ready at https://thereset.co.ke/membership`,
    ``,
    `Official WhatsApp Channel: https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B`,
    `Community Support (WhatsApp): +254 708 649 608`,
    ``,
    `"A space for becoming. Your growth, in motion."`,
    ``,
    `Warm regards,`,
    `The Reset Team`,
    `thereset.startwiser@gmail.com`,
  ].join('\r\n');

  // Strategy 1: Check if GMAIL_APP_PASSWORD is set in environment
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  if (appPassword) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: TARGET_ORGANIZER_EMAIL,
          pass: appPassword.replace(/\s+/g, ''),
        },
      });

      await transporter.sendMail({
        from: `"The Reset" <${TARGET_ORGANIZER_EMAIL}>`,
        to: toEmail,
        subject,
        text: bodyText,
      });

      return { success: true };
    } catch (smtpErr: any) {
      console.warn('Server SMTP error, falling back to OAuth:', smtpErr?.message);
    }
  }

  // Strategy 2: OAuth Bearer token
  const auth = getSavedServerAuth();
  const token = auth.accessToken || (params as any).token;

  if (!token) {
    return {
      success: false,
      error: 'No active server authorization token found for thereset.startwiser@gmail.com',
    };
  }

  const rfc2822 = [
    `To: <${toEmail}>`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 7bit`,
    ``,
    bodyText,
  ].join('\r\n');

  const encodedEmail = base64UrlEncode(rfc2822);

  try {
    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: encodedEmail,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errDetail = (errData as any).error?.message || response.statusText;
      return { success: false, error: errDetail };
    }

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network error during Gmail API send';
    return { success: false, error: msg };
  }
}

// -------------------------------------------------------------
// Public Endpoints
// -------------------------------------------------------------

// Page view tracker
app.post('/api/analytics/view', (_req, res) => {
  const views = recordPageView();
  res.json({ success: true, views });
});

// Payment-independent free community registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      interestArea = '',
      consentAccepted = true,
    } = req.body || {};

    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required.' });
    }
    if (consentAccepted === false) {
      return res.status(400).json({ error: 'Please accept community communication consent to continue.' });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const normalizedEmail = trimmedEmail.toLowerCase();
    const trimmedPhone = String(phone).trim();
    const trimmedInterest = String(interestArea || '').trim();
    const timestamp = new Date().toISOString();

    const current = readJsonArray(REGISTRATIONS_FILE);
    const existingIdx = current.findIndex(
      (item: any) =>
        String(item.normalizedEmail || item.email || '').trim().toLowerCase() === normalizedEmail
    );

    if (existingIdx >= 0) {
      const existingRecord = current[existingIdx];
      existingRecord.name = trimmedName || existingRecord.name;
      existingRecord.phone = trimmedPhone || existingRecord.phone;
      if (trimmedInterest) {
        existingRecord.interestArea = trimmedInterest;
      }
      existingRecord.normalizedEmail = normalizedEmail;
      existingRecord.communityAccessActive = true;
      existingRecord.consentAccepted = true;
      existingRecord.consentTimestamp = existingRecord.consentTimestamp || timestamp;
      existingRecord.updatedAt = timestamp;

      const emailResult = await sendTransactionalEmail({
        toEmail: trimmedEmail,
        toName: existingRecord.name,
        type: 'free_welcome',
      });

      let firestorePersisted = Boolean(existingRecord.firestorePersisted);
      if (!firestorePersisted) {
        const fsPayload = buildFirestoreRegistrationPayload(existingRecord, 'server_api');
        firestorePersisted = await createFirestoreDoc('registrations', fsPayload.id, fsPayload);
        existingRecord.firestorePersisted = firestorePersisted;
      }

      current[existingIdx] = existingRecord;
      try {
        writeJsonArray(REGISTRATIONS_FILE, current);
      } catch (saveErr) {
        console.error('Failed updating existing registration:', saveErr);
      }

      const mailConfig = getMailConfig();
      return res.json({
        success: true,
        alreadyRegistered: true,
        registrationId: existingRecord.id,
        status: computeEffectiveStatus(existingRecord),
        communityAccessActive: true,
        firestorePersisted,
        entitlements: existingRecord.entitlements || {
          thirtyDayResetRemaining: computeEffectiveStatus(existingRecord) === 'annual_member' ? 1 : 0,
          myResetTier:
            computeEffectiveStatus(existingRecord) === 'annual_member' ? 'annual_member' : 'introductory',
          specialistDiscountEligible: computeEffectiveStatus(existingRecord) === 'annual_member',
        },
        emailSent: emailResult.success,
        organizerAlertSent: false,
        emailMessageId: emailResult.messageId || null,
        emailError: emailResult.error || null,
        diagnostics: {
          hasAppPasswordConfigured: mailConfig.hasAppPassword,
          senderUser: mailConfig.user,
        },
      });
    }

    const registrationId = 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    const newRecord = {
      id: registrationId,
      name: trimmedName,
      email: trimmedEmail,
      normalizedEmail,
      phone: trimmedPhone,
      interestArea: trimmedInterest,
      consentAccepted: true,
      consentTimestamp: timestamp,
      registrationStatus: 'registered',
      communityAccessActive: true,
      status: 'community_participant',
      membershipStartDate: null,
      membershipExpiryDate: null,
      entitlements: {
        thirtyDayResetRemaining: 0,
        myResetTier: 'introductory',
        specialistDiscountEligible: false,
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      emailDispatched: false,
    };

    // 1. Send Free Community Welcome Email (zero Paybill demand)
    let emailSent = false;
    let emailMessageId: string | null = null;
    let emailError: string | null = null;

    const emailResult = await sendTransactionalEmail({
      toEmail: trimmedEmail,
      toName: trimmedName,
      type: 'free_welcome',
    });

    if (emailResult.success) {
      emailSent = true;
      emailMessageId = emailResult.messageId || null;
      newRecord.emailDispatched = true;
    } else {
      emailError = emailResult.error || null;
      console.warn('Server-side email dispatch notice:', emailResult.error);
    }

    // 2. Organizer notification alert to thereset.startwiser@gmail.com
    let organizerAlertSent = false;
    try {
      const alertResult = await sendTransactionalEmail({
        toEmail: TARGET_ORGANIZER_EMAIL,
        toName: 'The Reset Admin',
        type: 'organizer_registration_alert',
        registrantName: trimmedName,
        registrantEmail: trimmedEmail,
        registrantPhone: trimmedPhone,
        interestArea: trimmedInterest || 'Not specified',
        registrationId: newRecord.id,
        registeredAt: timestamp,
      });
      organizerAlertSent = alertResult.success;
      if (!alertResult.success) {
        console.warn('Organizer registration alert notice:', alertResult.error);
      }
    } catch (alertErr) {
      console.warn('Organizer alert dispatch error:', alertErr);
    }

    // Save registration to Firestore + local JSON
    const fsPayload = buildFirestoreRegistrationPayload(newRecord, 'web_form');
    const firestorePersisted = await createFirestoreDoc('registrations', fsPayload.id, fsPayload);
    (newRecord as any).firestorePersisted = firestorePersisted;

    try {
      current.push(newRecord);
      writeJsonArray(REGISTRATIONS_FILE, current);
    } catch (saveErr) {
      console.error('Failed to save to registrations.json:', saveErr);
    }

    const mailConfig = getMailConfig();

    return res.json({
      success: true,
      alreadyRegistered: false,
      registrationId: newRecord.id,
      status: newRecord.status,
      communityAccessActive: true,
      firestorePersisted,
      entitlements: newRecord.entitlements,
      emailSent,
      organizerAlertSent,
      emailMessageId,
      emailError,
      diagnostics: {
        hasAppPasswordConfigured: mailConfig.hasAppPassword,
        senderUser: mailConfig.user,
      },
    });
  } catch (err: unknown) {
    console.error('Error handling /api/register:', err);
    return res.status(500).json({ error: 'Internal server error processing registration.' });
  }
});

// Helper: handle membership status lookup
function handleMembershipStatusRequest(req: express.Request, res: express.Response) {
  const email = String(req.query?.email || '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email query parameter is required.' });
  }

  const registrations = readJsonArray(REGISTRATIONS_FILE);
  const transactions = readJsonArray(PAYMENT_TRANSACTIONS_FILE);
  const participant = registrations.find(
    (r) => String(r.normalizedEmail || r.email || '').trim().toLowerCase() === email
  );

  if (!participant) {
    return res.json({ found: false, communityAccessActive: false });
  }

  const participantTx = transactions.filter(
    (t) => String(t.email || '').trim().toLowerCase() === email
  );
  const effectiveStatus = computeEffectiveStatus(participant);

  return res.json({
    found: true,
    participantId: participant.id,
    name: participant.name,
    email: participant.email,
    phone: participant.phone || '',
    interestArea: participant.interestArea || '',
    status: effectiveStatus,
    communityAccessActive: participant.communityAccessActive !== false,
    membershipStartDate: participant.membershipStartDate || null,
    membershipExpiryDate: participant.membershipExpiryDate || null,
    entitlements: participant.entitlements || {
      thirtyDayResetRemaining: effectiveStatus === 'annual_member' ? 1 : 0,
      myResetTier: effectiveStatus === 'annual_member' ? 'annual_member' : 'introductory',
      specialistDiscountEligible: effectiveStatus === 'annual_member',
    },
    transactions: participantTx,
  });
}

// Helper: handle voluntary membership initiation
async function handleMembershipInitiateRequest(req: express.Request, res: express.Response) {
  try {
    const { email, name, phone, mpesaReference, notes } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const cleanRef = String(mpesaReference || '').trim().toUpperCase();

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return res.status(400).json({ success: false, error: 'A valid email address is required.' });
    }
    if (!cleanRef || cleanRef.length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid M-Pesa confirmation code (e.g. UBC12XYZ90).',
      });
    }

    const registrations = readJsonArray(REGISTRATIONS_FILE);
    const transactions = readJsonArray(PAYMENT_TRANSACTIONS_FILE);
    const nowIso = new Date().toISOString();

    let regIdx = registrations.findIndex(
      (r) => String(r.normalizedEmail || r.email || '').trim().toLowerCase() === normalizedEmail
    );

    let createdNewParticipant = false;
    if (regIdx < 0) {
      const newRec = {
        id: 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        name: String(name || normalizedEmail.split('@')[0]).trim(),
        email: String(email).trim(),
        normalizedEmail,
        phone: String(phone || '').trim(),
        interestArea: 'Annual Membership Upgrade',
        consentAccepted: true,
        consentTimestamp: nowIso,
        registrationStatus: 'registered',
        communityAccessActive: true,
        status: 'pending_payment',
        membershipStartDate: null,
        membershipExpiryDate: null,
        entitlements: {
          thirtyDayResetRemaining: 0,
          myResetTier: 'introductory',
          specialistDiscountEligible: false,
        },
        createdAt: nowIso,
        updatedAt: nowIso,
        emailDispatched: false,
      };
      registrations.push(newRec);
      regIdx = registrations.length - 1;
      createdNewParticipant = true;
    }

    const participant = registrations[regIdx];
    const effectiveCurrent = computeEffectiveStatus(participant);
    const isRenewal = Boolean(
      participant.membershipExpiryDate || effectiveCurrent === 'membership_expired'
    );

    const txId = 'tx_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const tx = {
      txId,
      participantId: participant.id,
      email: participant.email,
      displayName: participant.name,
      amount: 1000,
      currency: 'KES',
      method: 'mpesa_paybill',
      mpesaReference: cleanRef,
      status: 'pending_payment',
      type: isRenewal ? 'renewal' : 'upgrade',
      notes: String(notes || '').trim(),
      createdAt: nowIso,
      verifiedAt: null,
      verifiedBy: null,
    };

    if (effectiveCurrent !== 'annual_member') {
      participant.status = 'pending_payment';
    }
    participant.communityAccessActive = true;
    participant.lastTransactionId = txId;
    participant.updatedAt = nowIso;
    registrations[regIdx] = participant;

    transactions.unshift(tx);
    writeJsonArray(REGISTRATIONS_FILE, registrations);
    writeJsonArray(PAYMENT_TRANSACTIONS_FILE, transactions);

    // Persist to Firestore so cross-device Admin Console sees it immediately
    const txFirestorePersisted = await createFirestoreDoc('payment_transactions', txId, {
      txId,
      participantId: String(participant.id).slice(0, 128),
      email: String(participant.email).slice(0, 160),
      displayName: String(participant.name || '').slice(0, 120),
      amount: 1000,
      currency: 'KES',
      method: 'mpesa_paybill',
      mpesaReference: cleanRef.slice(0, 40),
      status: 'pending_payment',
      type: tx.type,
      notes: String(notes || '').trim().slice(0, 500),
      createdAt: nowIso,
      verifiedAt: null,
      verifiedBy: null,
    });
    if (createdNewParticipant) {
      const regPayload = buildFirestoreRegistrationPayload(participant, 'membership_upgrade');
      await createFirestoreDoc('registrations', regPayload.id, regPayload);
    }

    recordServerAuditLog(
      'membership_upgrade_initiated',
      participant.email,
      txId,
      `Submitted M-Pesa ref ${cleanRef} (${tx.type}, KES 1,000)`
    );

    // Notify organizer of M-Pesa verification submission
    try {
      await sendTransactionalEmail({
        toEmail: TARGET_ORGANIZER_EMAIL,
        toName: 'The Reset Admin',
        type: 'organizer_payment_alert',
        registrantName: participant.name,
        registrantEmail: participant.email,
        registrantPhone: participant.phone || 'Not provided',
        mpesaReference: cleanRef,
        transactionType: tx.type as 'upgrade' | 'renewal',
        transactionId: txId,
        registeredAt: nowIso,
      });
    } catch (alertErr) {
      console.warn('Organizer payment alert notice:', alertErr);
    }

    return res.json({
      success: true,
      transaction: tx,
      status: participant.status,
      communityAccessActive: true,
      participantId: participant.id,
      firestorePersisted: txFirestorePersisted,
    });
  } catch (err: unknown) {
    console.error('Error handling membership initiation:', err);
    return res.status(500).json({ success: false, error: 'Server error initiating membership.' });
  }
}

// Helper: handle admin payment verification
async function handleAdminVerifyPaymentRequest(req: express.Request, res: express.Response) {
  try {
    const authHeader = req.headers['authorization'] || '';
    const bearerToken =
      typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')
        ? authHeader.substring(7).trim()
        : '';
    const headerPasscode = String(
      req.headers['x-admin-passcode'] || req.headers['x-api-secret'] || bearerToken || ''
    ).trim();
    const {
      txId,
      decision,
      actorEmail = TARGET_ORGANIZER_EMAIL,
      adminNotes = '',
      passcode,
      adminPasscode,
    } = req.body || {};

    const candidateSecret = String(headerPasscode || passcode || adminPasscode || '').trim();

    // A claimed actorEmail is not proof of identity; require the admin passcode.
    if (!verifyPasscodeOrSecret(candidateSecret)) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized: Valid admin credentials are required to verify payments.',
      });
    }

    if (!txId || !['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({
        success: false,
        error: 'txId and valid decision (approved | rejected) are required.',
      });
    }

    const transactions = readJsonArray(PAYMENT_TRANSACTIONS_FILE);
    const registrations = readJsonArray(REGISTRATIONS_FILE);

    const txIdx = transactions.findIndex((t) => t.txId === txId);
    if (txIdx < 0) {
      return res.status(404).json({ success: false, error: 'Transaction not found.' });
    }

    const tx = transactions[txIdx];
    const now = new Date();
    const nowIso = now.toISOString();

    tx.status = decision === 'approved' ? 'verified' : 'rejected';
    tx.verifiedAt = nowIso;
    tx.verifiedBy = actorEmail || TARGET_ORGANIZER_EMAIL;
    if (adminNotes) tx.notes = String(adminNotes).trim();
    transactions[txIdx] = tx;

    const regIdx = registrations.findIndex(
      (r) =>
        r.id === tx.participantId ||
        String(r.normalizedEmail || r.email || '').trim().toLowerCase() ===
          String(tx.email || '').trim().toLowerCase()
    );

    let updatedParticipant: any = null;
    if (regIdx >= 0) {
      const member = registrations[regIdx];
      member.communityAccessActive = true;
      member.updatedAt = nowIso;

      if (decision === 'approved') {
        const currentExpiry = member.membershipExpiryDate
          ? new Date(member.membershipExpiryDate)
          : null;
        const baseStart =
          currentExpiry && !Number.isNaN(currentExpiry.getTime()) && currentExpiry.getTime() > now.getTime()
            ? currentExpiry
            : now;
        const expiry = new Date(baseStart.getTime() + 365 * 24 * 60 * 60 * 1000);

        member.status = 'annual_member';
        member.membershipStartDate = member.membershipStartDate || nowIso;
        member.membershipExpiryDate = expiry.toISOString();
        member.entitlements = {
          thirtyDayResetRemaining: 1,
          myResetTier: 'annual_member',
          specialistDiscountEligible: true,
        };
      } else {
        const prevExpiry = member.membershipExpiryDate
          ? new Date(member.membershipExpiryDate).getTime()
          : null;
        member.status =
          prevExpiry && prevExpiry < now.getTime()
            ? 'membership_expired'
            : prevExpiry && prevExpiry >= now.getTime()
            ? 'annual_member'
            : 'community_participant';
      }
      registrations[regIdx] = member;
      updatedParticipant = member;
    }

    writeJsonArray(PAYMENT_TRANSACTIONS_FILE, transactions);
    writeJsonArray(REGISTRATIONS_FILE, registrations);

    recordServerAuditLog(
      decision === 'approved' ? 'membership_payment_verified' : 'membership_payment_rejected',
      actorEmail || TARGET_ORGANIZER_EMAIL,
      txId,
      `${decision.toUpperCase()} payment ${tx.mpesaReference} for ${tx.email}`
    );

    if (decision === 'approved' && updatedParticipant) {
      try {
        await sendTransactionalEmail({
          toEmail: updatedParticipant.email,
          toName: updatedParticipant.name,
          type: 'annual_membership_confirmed',
          mpesaReference: tx.mpesaReference,
          membershipExpiryDate: updatedParticipant.membershipExpiryDate,
        });
      } catch (mailErr) {
        console.warn('Annual confirmation email dispatch notice:', mailErr);
      }
    }

    return res.json({
      success: true,
      transaction: tx,
      participantStatus: updatedParticipant?.status || null,
      participant: updatedParticipant,
    });
  } catch (err: unknown) {
    console.error('Error verifying payment:', err);
    return res.status(500).json({ success: false, error: 'Server error verifying payment.' });
  }
}

app.get('/api/membership/status', handleMembershipStatusRequest);
app.get('/api/membership', handleMembershipStatusRequest);
app.post('/api/membership/initiate', handleMembershipInitiateRequest);
app.post('/api/membership', (req, res) => {
  if (req.body?.action === 'verify') {
    return handleAdminVerifyPaymentRequest(req, res);
  }
  return handleMembershipInitiateRequest(req, res);
});
app.post('/api/admin/verify-payment', handleAdminVerifyPaymentRequest);

// Institutional & Contact Inquiry endpoint
app.post('/api/institutional-inquiry', async (req, res) => {
  try {
    const {
      organisationName = 'Individual Inquiry',
      organisationType = 'Business / Corporate',
      contactPerson,
      email,
      phone = '',
      focusArea = 'General Engagement',
      message,
    } = req.body || {};

    if (!contactPerson || !email || !message) {
      return res.status(400).json({
        success: false,
        error: 'Contact name, email address, and message are required.',
      });
    }

    const inquiryId = 'inq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const timestamp = new Date().toISOString();

    const newInquiry = {
      id: inquiryId,
      organisationName: String(organisationName).trim(),
      organisationType: String(organisationType).trim(),
      contactPerson: String(contactPerson).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      focusArea: String(focusArea).trim(),
      message: String(message).trim(),
      createdAt: timestamp,
    };

    try {
      const current = JSON.parse(fs.readFileSync(INSTITUTIONAL_INQUIRIES_FILE, 'utf-8'));
      current.push(newInquiry);
      fs.writeFileSync(INSTITUTIONAL_INQUIRIES_FILE, JSON.stringify(current, null, 2));
    } catch (saveErr) {
      console.error('Failed to save to institutional_inquiries.json:', saveErr);
    }

    let emailSent = false;
    let emailError: string | null = null;
    try {
      const emailRes = await sendTransactionalEmail({
        toEmail: TARGET_ORGANIZER_EMAIL,
        toName: 'The Reset Facilitation Team',
        type: 'institutional_inquiry_alert',
        organisationName: newInquiry.organisationName,
        organisationType: newInquiry.organisationType,
        contactPerson: newInquiry.contactPerson,
        inquiryEmail: newInquiry.email,
        inquiryPhone: newInquiry.phone,
        focusArea: newInquiry.focusArea,
        inquiryMessage: newInquiry.message,
        inquiryId: newInquiry.id,
      });
      emailSent = emailRes.success;
      emailError = emailRes.error || null;
    } catch (mailErr: any) {
      emailError = mailErr?.message || 'Failed to dispatch email notification';
    }

    return res.json({
      success: true,
      inquiryId: newInquiry.id,
      emailSent,
      emailError,
    });
  } catch (err: unknown) {
    console.error('Error handling /api/institutional-inquiry:', err);
    return res.status(500).json({ success: false, error: 'Internal server error processing inquiry.' });
  }
});

// Dedicated Transactional Email Dispatch Endpoint (Passcode/Secret Protected)
app.post('/api/send-email', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'] || '';
    const bearerToken = typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.substring(7).trim()
      : '';

    const headerPasscode = (req.headers['x-admin-passcode'] || req.headers['x-api-secret'] || bearerToken) as string;
    const bodyPasscode = req.body?.passcode || req.body?.secret || req.body?.adminPasscode;
    const candidateSecret = String(headerPasscode || bodyPasscode || '').trim();
    const body = req.body || {};

    // Without admin credentials, only the standard free welcome email may be sent,
    // using the built-in template. Custom subject, text or html require credentials.
    const isAdmin = verifyPasscodeOrSecret(candidateSecret);
    const isPublicWelcome = body.type === 'free_welcome';
    if (!isAdmin && isPublicWelcome) {
      delete body.subject;
      delete body.text;
      delete body.html;
      delete body.isTest;
    }

    if (!isAdmin && !isPublicWelcome) {
      return res.status(401).json({
        success: false,
        error:
          'Unauthorized: A valid admin passcode or app secret is required. Provide it via the x-admin-passcode header, x-api-secret header, or authorization Bearer token.',
      });
    }

    const {
      to,
      toEmail,
      name,
      toName,
      type = 'registration_confirmation',
      subject,
      text,
      html,
      isTest = false,
    } = req.body || {};

    const targetRecipient = String(toEmail || to || '').trim();
    if (!targetRecipient || !targetRecipient.includes('@') || !targetRecipient.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'A valid recipient email address (toEmail or to) is required.',
      });
    }

    const targetName = String(toName || name || 'Participant').trim();
    const mailConfig = getMailConfig();

    if (!mailConfig.hasAppPassword && !mailConfig.hasAccessToken) {
      return res.status(400).json({
        success: false,
        error:
          'GMAIL_APP_PASSWORD is not configured in environment variables. Add GMAIL_APP_PASSWORD with the 16-character Google App Password for ' +
          mailConfig.user,
      });
    }

    const result = await sendTransactionalEmail({
      toEmail: targetRecipient,
      toName: targetName,
      type,
      subject,
      text,
      html,
      isTest: Boolean(isTest || type === 'test'),
    });

    if (result.success) {
      return res.status(200).json({
        success: true,
        messageId: result.messageId || 'sent-' + Date.now(),
        recipient: targetRecipient,
        recipientName: targetName,
        type,
        sender: mailConfig.user,
        portUsed: result.portUsed || 465,
        timestamp: new Date().toISOString(),
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to dispatch email via SMTP.',
        sender: mailConfig.user,
        diagnostics: result.diagnostics || null,
      });
    }
  } catch (err: any) {
    console.error('Error in /api/send-email:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error while processing transactional email dispatch.',
    });
  }
});

// -------------------------------------------------------------
// The Reset Companion — Notifications & Reminders Endpoints
// -------------------------------------------------------------

// Helper to sanitize international phone numbers for WhatsApp
function sanitizeWhatsAppPhone(rawPhone?: string): string {
  if (!rawPhone) return '';
  let digits = rawPhone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    digits = digits.substring(1);
  }
  // Kenyan local numbers: 07xx or 01xx -> 2547xx or 2541xx
  if (digits.startsWith('0') && (digits.length === 10)) {
    digits = '254' + digits.substring(1);
  } else if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    digits = '254' + digits;
  }
  return digits;
}

// Dedicated Companion Email Reminder Dispatch
app.post('/api/companion/send-reminder', async (req, res) => {
  try {
    const {
      toEmail,
      displayName = 'Participant',
      actionTitle,
      dueDate,
      goalTitle,
      category,
      isTest = false,
    } = req.body || {};

    const cleanEmail = String(toEmail || '').trim();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'A valid email address is required to dispatch reminders.',
      });
    }

    const mailConfig = getMailConfig();
    const result = await sendTransactionalEmail({
      toEmail: cleanEmail,
      toName: displayName,
      type: 'companion_reminder',
      actionTitle: actionTitle || 'Review personal priorities',
      dueDate: dueDate || 'Today',
      goalTitle: goalTitle || 'Personal Growth & Alignment',
      category: category || 'Focus Area',
      isTest: Boolean(isTest),
    });

    if (result.success) {
      return res.json({
        success: true,
        messageId: result.messageId || 'sent-' + Date.now(),
        toEmail: cleanEmail,
        timestamp: new Date().toISOString(),
        sender: mailConfig.user,
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to dispatch companion email reminder.',
        sender: mailConfig.user,
        diagnostics: result.diagnostics || null,
      });
    }
  } catch (err: any) {
    console.error('Error handling /api/companion/send-reminder:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error processing reminder dispatch.',
    });
  }
});

// Dedicated Companion WhatsApp Notification & Direct Link Generator
app.post('/api/companion/send-whatsapp', async (req, res) => {
  try {
    const {
      phone,
      displayName = 'Friend',
      actionTitle,
      dueDate,
      goalTitle,
      messageType = 'reminder', // 'reminder' | 'test' | 'help'
      note,
    } = req.body || {};

    const cleanPhone = sanitizeWhatsAppPhone(phone);
    if (!cleanPhone || cleanPhone.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'A valid phone number with country code is required (e.g. +254 708 649 608).',
      });
    }

    let formattedMessage = '';
    const companionUrl = 'https://thereset.co.ke/companion';

    if (messageType === 'test') {
      formattedMessage = [
        `*MYRESET BY THE RESET — Notification Test*`,
        ``,
        `Hello *${displayName}*!`,
        ``,
        `*Your WhatsApp notifications are active.*`,
        `You are set up to receive gentle reminders for your chosen next steps and weekly reviews.`,
        ``,
        `_"A space for becoming. Your growth, in motion."_`,
        ``,
        `Access your workspace anytime:`,
        `${companionUrl}`,
      ].join('\n');
    } else if (messageType === 'help') {
      formattedMessage = [
        `*MYRESET BY THE RESET — Accountability Support*`,
        ``,
        `Hello! I am working through MyReset. For my current action (*"${actionTitle || 'My Next Step'}"*), I am reaching out for a quick check-in:`,
        ``,
        `"${note || 'Checking in on my next step. Appreciate your guidance and encouragement!'}"`,
        ``,
        `_"A space for becoming. Your growth, in motion."_`,
      ].join('\n');
    } else {
      formattedMessage = [
        `*MYRESET BY THE RESET — Daily Focus*`,
        ``,
        `Hello *${displayName}*! Here is your chosen next action:`,
        ``,
        `• *Next Step:* ${actionTitle || 'Review personal priorities'}`,
        `• *Target Due:* ${dueDate || 'Today'}`,
        `• *Supporting Goal:* ${goalTitle || 'Focus Priority'}`,
        ``,
        `_"A space for becoming. Your growth, in motion."_`,
        ``,
        `Tap to complete, reschedule, or adjust your step:`,
        `${companionUrl}`,
      ].join('\n');
    }

    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(formattedMessage)}`;

    // Optional: If WhatsApp Cloud API credentials are provided in env, dispatch server-side
    const waToken = process.env.WHATSAPP_API_TOKEN;
    const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    let apiDispatched = false;
    let apiError: string | null = null;

    if (waToken && waPhoneId) {
      try {
        const fbRes = await fetch(`https://graph.facebook.com/v19.0/${waPhoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: cleanPhone,
            type: 'text',
            text: { preview_url: true, body: formattedMessage },
          }),
        });

        if (fbRes.ok) {
          apiDispatched = true;
        } else {
          const fbErr = await fbRes.json().catch(() => ({}));
          apiError = (fbErr as any)?.error?.message || fbRes.statusText;
        }
      } catch (err: any) {
        apiError = err?.message || 'Failed to dispatch via WhatsApp Cloud API';
      }
    }

    return res.json({
      success: true,
      deliveredVia: apiDispatched ? 'whatsapp_cloud_api' : 'direct_link',
      phone: cleanPhone,
      waUrl,
      formattedMessage,
      apiError,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Error handling /api/companion/send-whatsapp:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Server error processing WhatsApp dispatch.',
    });
  }
});

// -------------------------------------------------------------
// Admin Endpoints (/api/admin/*)
// -------------------------------------------------------------

// Audit log helper
function recordServerAuditLog(action: string, actorEmail: string, targetId: string, details: string) {
  try {
    let logs: any[] = [];
    if (fs.existsSync(AUDIT_LOGS_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8'));
    }
    const entry = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      action,
      actorEmail: actorEmail || TARGET_ORGANIZER_EMAIL,
      targetId: String(targetId || ''),
      details: String(details || ''),
      timestamp: new Date().toISOString(),
    };
    logs.unshift(entry);
    if (logs.length > 500) logs = logs.slice(0, 500); // keep recent 500
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(logs, null, 2));
    return entry;
  } catch (err) {
    console.error('Failed to write audit log:', err);
    return null;
  }
}

// Dedicated Admin Passcode Verification Endpoint
app.post('/api/admin/verify-passcode', (req, res) => {
  const { passcode } = req.body || {};
  const headerPasscode = req.headers['x-admin-passcode'];
  const candidate = String(passcode || headerPasscode || '').trim();
  const configuredPasscode = (process.env.ADMIN_PASSCODE || process.env.ADMIN_SECRET || '').trim();

  if (candidate && configuredPasscode && candidate === configuredPasscode) {
    recordServerAuditLog('admin_login_passcode', TARGET_ORGANIZER_EMAIL, 'admin_passcode', 'Admin session verified via passcode');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  return res.status(401).json({ authorized: false, error: 'Invalid admin passcode.' });
});

// Session verification for administrators
app.post('/api/admin/verify-session', (req, res) => {
  const { email, secret, passcode } = req.body || {};
  const candidateEmail = String(email || '').trim().toLowerCase();
  const candidatePasscode = String(passcode || secret || '').trim();
  const configuredSecret = (process.env.ADMIN_SECRET || process.env.ADMIN_PASSCODE || '').trim();

  // 1. Passcode verification
  if (candidatePasscode && configuredSecret && candidatePasscode === configuredSecret) {
    recordServerAuditLog('admin_login_passcode', TARGET_ORGANIZER_EMAIL, 'admin_passcode', 'Admin session verified via passcode');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  // 2. Google OAuth authenticated admin
  if (candidateEmail && AUTHORIZED_ADMIN_EMAILS.has(candidateEmail)) {
    recordServerAuditLog('admin_login', candidateEmail, 'admin_session', 'Admin session verified via Google OAuth');
    return res.json({ authorized: true, email: candidateEmail });
  }

  // 3. Server emergency secret if explicitly set in environment
  if (configuredSecret && candidatePasscode === configuredSecret) {
    recordServerAuditLog('admin_login_emergency', TARGET_ORGANIZER_EMAIL, 'admin_secret', 'Admin session verified via emergency secret');
    return res.json({ authorized: true, email: TARGET_ORGANIZER_EMAIL });
  }

  return res.status(403).json({ authorized: false, error: 'Access denied: unauthorized administrator' });
});

// Admin Audit Logs Endpoint
app.get('/api/admin/audit-logs', (_req, res) => {
  try {
    let logs: any[] = [];
    if (fs.existsSync(AUDIT_LOGS_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8'));
    }
    res.json({ success: true, logs });
  } catch {
    res.json({ success: true, logs: [] });
  }
});

app.post('/api/admin/record-audit', (req, res) => {
  const { action, actorEmail, targetId, details } = req.body || {};
  if (!action) return res.status(400).json({ error: 'Action required' });
  const entry = recordServerAuditLog(action, actorEmail, targetId, details);
  res.json({ success: true, log: entry });
});

app.get('/api/admin/transactions', async (req, res) => {
  const localTx = readJsonArray(PAYMENT_TRANSACTIONS_FILE);
  const authHeader = String(req.headers['authorization'] || '');
  const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  const cloudTx = bearer ? await queryFirestoreWithToken('payment_transactions', bearer) : [];
  const mergedMap = new Map<string, any>();
  [...localTx, ...cloudTx].forEach((tx: any) => {
    if (tx?.txId) mergedMap.set(tx.txId, tx);
  });
  const transactions = Array.from(mergedMap.values()).sort(
    (a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
  res.json({ success: true, transactions });
});

app.get('/api/admin/metrics', async (req, res) => {
  const analytics = getAnalyticsData();
  const auth = getSavedServerAuth();
  const localRegs = readJsonArray(REGISTRATIONS_FILE);
  const localTx = readJsonArray(PAYMENT_TRANSACTIONS_FILE);

  const authHeader = String(req.headers['authorization'] || '');
  const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
  const cloudRegs = bearer ? await queryFirestoreWithToken('registrations', bearer) : [];
  const cloudTx = bearer ? await queryFirestoreWithToken('payment_transactions', bearer) : [];

  const regByEmail = new Map<string, any>();
  [...localRegs, ...cloudRegs].forEach((r: any) => {
    const norm = String(r.normalizedEmail || r.email || '').trim().toLowerCase();
    if (norm) regByEmail.set(norm, r);
  });
  const registrations = Array.from(regByEmail.values());

  const txMap = new Map<string, any>();
  [...localTx, ...cloudTx].forEach((t: any) => {
    if (t?.txId) txMap.set(t.txId, t);
  });
  const transactions = Array.from(txMap.values());

  const regCount = registrations.length;
  const views = Math.max(analytics.totalViews, regCount);
  const conversionRate = views > 0 ? ((regCount / views) * 100).toFixed(1) : '0.0';

  let freeParticipantsCount = 0;
  let pendingPaymentsCount = 0;
  let annualMembersCount = 0;
  let expiredMembersCount = 0;

  registrations.forEach((r: any) => {
    const eff = computeEffectiveStatus(r);
    if (eff === 'annual_member') annualMembersCount += 1;
    else if (eff === 'pending_payment') pendingPaymentsCount += 1;
    else if (eff === 'membership_expired') expiredMembersCount += 1;
    else freeParticipantsCount += 1;
  });

  const verifiedTransactions = transactions.filter((t: any) => t.status === 'verified');
  const verifiedRevenue = verifiedTransactions.reduce(
    (sum: number, t: any) => sum + (Number(t.amount) || 1000),
    0
  );

  res.json({
    totalViews: views,
    totalRegistrations: regCount,
    freeParticipantsCount,
    pendingPaymentsCount,
    annualMembersCount,
    expiredMembersCount,
    verifiedRevenue,
    estimatedRevenue: verifiedRevenue,
    conversionRate: Number(conversionRate),
    emailConnected: !!auth.accessToken,
    organizerEmail: auth.email,
    savedAt: auth.savedAt,
    lastRegistration: registrations.length > 0 ? registrations[registrations.length - 1].createdAt : null,
  });
});

app.get('/api/admin/registrations', async (req, res) => {
  try {
    const localList = readJsonArray(REGISTRATIONS_FILE);
    const authHeader = String(req.headers['authorization'] || '');
    const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    const cloudList = bearer ? await queryFirestoreWithToken('registrations', bearer) : [];

    const mergedByEmail = new Map<string, any>();
    [...localList, ...cloudList].forEach((r: any) => {
      const norm = String(r.normalizedEmail || r.email || '').trim().toLowerCase();
      if (!norm) return;
      mergedByEmail.set(norm, {
        ...r,
        status: computeEffectiveStatus(r),
        communityAccessActive: r.communityAccessActive !== false,
      });
    });

    const list = Array.from(mergedByEmail.values()).sort(
      (a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    res.json({ success: true, registrations: list });
  } catch {
    res.json({ success: true, registrations: [] });
  }
});

app.post('/api/admin/store-token', (req, res) => {
  const { accessToken, email } = req.body;
  if (!accessToken) {
    return res.status(400).json({ error: 'Access token is required.' });
  }

  saveServerAuth(accessToken, email || TARGET_ORGANIZER_EMAIL);
  res.json({ success: true, message: 'Server authorization stored persistently.' });
});

app.post('/api/admin/test-email', async (req, res) => {
  const { toEmail } = req.body;
  if (!toEmail) {
    return res.status(400).json({ error: 'Recipient email is required.' });
  }

  const result = await sendTransactionalEmail({
    toEmail: String(toEmail).trim(),
    toName: 'Reset Admin Test',
    type: 'test',
    isTest: true,
  });

  if (result.success) {
    res.json({
      success: true,
      message: `Test email dispatched successfully to ${toEmail}`,
      messageId: result.messageId,
    });
  } else {
    res.status(500).json({ success: false, error: result.error });
  }
});

app.get('/api/admin/export-csv', (_req, res) => {
  try {
    const list = readJsonArray(REGISTRATIONS_FILE);
    let csv =
      'ID,Name,Email,WhatsApp/Phone,Interest Area,Status,Community Access,Membership Start,Membership Expiry,30-Day Reset Entitlements,Registered At,Email Dispatched\r\n';
    list.forEach((item: any) => {
      const eff = computeEffectiveStatus(item);
      const resetRemaining = item.entitlements?.thirtyDayResetRemaining ?? (eff === 'annual_member' ? 1 : 0);
      csv += `"${item.id}","${(item.name || '').replace(/"/g, '""')}","${(item.email || '').replace(/"/g, '""')}","${(item.phone || '').replace(/"/g, '""')}","${(item.interestArea || '').replace(/"/g, '""')}","${eff}","${item.communityAccessActive !== false ? 'Yes' : 'No'}","${item.membershipStartDate || ''}","${item.membershipExpiryDate || ''}","${resetRemaining}","${item.createdAt || ''}","${item.emailDispatched ? 'Yes' : 'No'}"\r\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="the_reset_registrations.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).send('Error generating CSV');
  }
});

// Backward compatibility aliases
app.get('/api/organizer/status', (_req, res) => {
  const auth = getSavedServerAuth();
  let count = 0;
  try {
    const current = JSON.parse(fs.readFileSync(REGISTRATIONS_FILE, 'utf-8'));
    count = current.length;
  } catch {}

  res.json({
    connected: !!auth.accessToken,
    email: auth.email,
    savedAt: auth.savedAt,
    registrationCount: count,
  });
});

app.post('/api/organizer/store-token', (req, res) => {
  const { accessToken, email } = req.body;
  if (!accessToken) return res.status(400).json({ error: 'Access token required' });
  saveServerAuth(accessToken, email || TARGET_ORGANIZER_EMAIL);
  res.json({ success: true });
});

app.post('/api/organizer/test-email', async (req, res) => {
  const { toEmail } = req.body;
  const result = await sendWelcomeEmailServer({
    toEmail: String(toEmail).trim(),
    toName: 'Reset Test Recipient',
  });
  if (result.success) res.json({ success: true, message: `Sent to ${toEmail}` });
  else res.status(500).json({ success: false, error: result.error });
});

// -------------------------------------------------------------
// Editorial Articles Server Sync & Dynamic OG Preview Images
// -------------------------------------------------------------

function readStoredArticles(): any[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function fromFirestoreArticleValue(val: any): any {
  if (!val || typeof val !== 'object') return val;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const vals = val.arrayValue?.values;
    return Array.isArray(vals) ? vals.map(fromFirestoreArticleValue) : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      out[k] = fromFirestoreArticleValue(v);
    }
    return out;
  }
  return undefined;
}

async function fetchFirestoreArticlesRest(): Promise<any[]> {
  if (!FIREBASE_REST_CONFIG?.projectId) return [];
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_REST_CONFIG.projectId}/databases/${encodeURIComponent(
      FIREBASE_REST_CONFIG.firestoreDatabaseId
    )}/documents:runQuery${FIREBASE_REST_CONFIG.apiKey ? `?key=${encodeURIComponent(FIREBASE_REST_CONFIG.apiKey)}` : ''}`;

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
        },
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!resp.ok) return [];
    const rows = (await resp.json()) as any[];
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r) => r?.document?.fields)
      .map((r) => {
        const out: Record<string, any> = {};
        for (const [k, v] of Object.entries(r.document.fields)) {
          out[k] = fromFirestoreArticleValue(v);
        }
        return out;
      });
  } catch {
    return [];
  }
}

app.get('/api/articles', async (req, res) => {
  const slug = String(req.query.slug || '').trim();
  const includeDrafts = String(req.query.all || '') === '1';

  const localStored = readStoredArticles();
  const cloudStored = await fetchFirestoreArticlesRest();

  const bySlug = new Map<string, any>();
  for (const item of localStored) {
    if (item?.slug) bySlug.set(item.slug, item);
  }
  for (const item of cloudStored) {
    if (item?.slug) bySlug.set(item.slug, item);
  }

  const list = Array.from(bySlug.values()).filter(
    (a) => includeDrafts || !a?.status || a.status === 'published'
  );

  if (slug) {
    const found = list.find((a) => a?.slug === slug);
    if (!found) return res.status(404).json({ error: 'Article not found' });
    return res.json({ article: found });
  }
  return res.json({ articles: list });
});

app.post('/api/articles', (req, res) => {
  const { article } = req.body || {};
  if (!article || !article.slug || !article.title) {
    return res.status(400).json({ error: 'Article with slug and title is required' });
  }
  try {
    const cleanSlug = String(article.slug)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const normalizedArticle = { ...article, slug: cleanSlug || article.slug };
    const current = readStoredArticles();
    const idx = current.findIndex(
      (a) => a?.id === normalizedArticle.id || a?.slug === normalizedArticle.slug
    );
    if (idx >= 0) {
      current[idx] = { ...current[idx], ...normalizedArticle };
    } else {
      current.unshift(normalizedArticle);
    }
    fs.writeFileSync(ARTICLES_FILE, JSON.stringify(current, null, 2));
    invalidateSnapshotCache(`/insights/${normalizedArticle.slug}`);
    invalidateSnapshotCache('/insights');
    return res.json({ success: true, article: normalizedArticle });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to persist article' });
  }
});

app.delete('/api/articles', (req, res) => {
  const id = String(req.query.id || req.body?.id || '').trim();
  const slug = String(req.query.slug || req.body?.slug || '').trim();
  if (!id && !slug) {
    return res.status(400).json({ error: 'Article id or slug required' });
  }
  try {
    const current = readStoredArticles();
    const removed = current.find((a) => a?.id === id || a?.slug === slug || a?.slug === id);
    const next = current.filter((a) => a?.id !== id && a?.slug !== slug && a?.slug !== id);
    fs.writeFileSync(ARTICLES_FILE, JSON.stringify(next, null, 2));
    if (removed?.slug) invalidateSnapshotCache(`/insights/${removed.slug}`);
    if (slug) invalidateSnapshotCache(`/insights/${slug}`);
    invalidateSnapshotCache('/insights');
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to delete article' });
  }
});

async function handlePageSnapshotRequest(req: express.Request, res: express.Response) {
  try {
    const slug = String(req.query.slug || '').trim();
    const rawPath = slug ? `/insights/${slug}` : String(req.query.path || '/');
    const forceRefresh = String(req.query.refresh || '') === '1';

    const result = await getOrCapturePageSnapshot(rawPath, PORT, { forceRefresh });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('X-Snapshot-Source', result.source);
    res.setHeader(
      'Cache-Control',
      forceRefresh ? 'no-store' : 'public, max-age=3600, stale-while-revalidate=86400'
    );
    return res.status(200).send(result.buffer);
  } catch (err) {
    console.error('Snapshot generation error:', err);
    const fallbackPreview = path.join(__dirname, 'public', 'the-reset-preview.jpg');
    if (fs.existsSync(fallbackPreview)) {
      res.setHeader('Content-Type', 'image/jpeg');
      return res.sendFile(fallbackPreview);
    }
    return res.status(500).send('Page snapshot unavailable');
  }
}

app.get('/api/snapshot', handlePageSnapshotRequest);

async function handleOgCardRequest(req: express.Request, res: express.Response) {
  try {
    const type = String(req.query.type || 'article').toLowerCase();
    const slug = String(req.query.slug || '').trim();
    const explicitPath = String(req.query.path || '').trim();
    const forceCard = String(req.query.card || '') === '1';

    // Default: serve authentic rendered page snapshot for articles & public pages
    if (!forceCard && (explicitPath || (type === 'article' && slug))) {
      const targetPath = explicitPath || `/insights/${slug}`;
      const result = await getOrCapturePageSnapshot(targetPath, PORT, {
        forceRefresh: String(req.query.refresh || '') === '1',
      });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('X-Snapshot-Source', result.source);
      res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      return res.status(200).send(result.buffer);
    }

    let payload: ShareCardPayload | null = null;
    let cacheKey = 'default-og';

    if (type === 'article' && slug) {
      const article = await resolveArticleForSeo(slug);
      if (article) {
        const pubLabel = article.publishedDate
          ? new Date(article.publishedDate).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : '2026';
        payload = {
          kind: 'article',
          kicker: 'THE RESET · THE COMMONS',
          category: article.category || 'Reflection',
          title: article.title,
          summary: article.summary || article.metaDescription,
          metaLeft: `${article.author?.name || 'The Reset Editorial Team'} · ${article.readingTimeMinutes || 5} min read`,
          metaRight: `thereset.co.ke · ${pubLabel}`,
        };
        cacheKey = `article:${article.slug}:${article.updatedDate}:${article.title}`;
      }
    }

    if (!payload && req.query.title) {
      payload = {
        kind: 'content',
        kicker: String(req.query.kicker || 'THE RESET · A SPACE FOR BECOMING'),
        category: String(req.query.category || 'Community Guide'),
        title: String(req.query.title),
        summary: String(
          req.query.summary || 'Your growth, in motion. Practical insights across Grow, Discover, Connect, and Move.'
        ),
        metaLeft: String(req.query.metaLeft || 'The Reset Community'),
        metaRight: 'thereset.co.ke',
      };
      cacheKey = `custom:${payload.category}:${payload.title}:${payload.summary}`;
    }

    if (!payload) {
      const result = await getOrCapturePageSnapshot('/', PORT);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('X-Snapshot-Source', result.source);
      res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
      return res.status(200).send(result.buffer);
    }

    const pngBuffer = renderOgCardPng(cacheKey, payload);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    return res.status(200).send(pngBuffer);
  } catch (err) {
    console.error('OG card generation fallback:', err);
    const fallbackPreview = path.join(__dirname, 'public', 'the-reset-preview.jpg');
    if (fs.existsSync(fallbackPreview)) {
      res.setHeader('Content-Type', 'image/jpeg');
      return res.sendFile(fallbackPreview);
    }
    return res.status(404).send('Preview image unavailable');
  }
}

app.get('/api/og/article', handleOgCardRequest);
app.get('/api/og', handleOgCardRequest);

// -------------------------------------------------------------
// Technical SEO & Crawlability Routes (/robots.txt & /sitemap.xml)
// -------------------------------------------------------------

// Serve valid plain-text robots.txt
app.get('/robots.txt', (_req, res) => {
  const robotsPath = path.join(__dirname, 'public', 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.sendFile(robotsPath);
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /companion\nDisallow: /api/\n\nSitemap: https://thereset.co.ke/sitemap.xml\n`);
});

// Serve valid XML sitemap
app.get('/sitemap.xml', (_req, res) => {
  const sitemapPath = path.join(__dirname, 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.sendFile(sitemapPath);
  }
  res.status(404).send('Sitemap not found');
});

// Enforce X-Robots-Tag: noindex, nofollow on private routes
app.use((req, res, next) => {
  if (req.path.startsWith('/admin') || req.path.startsWith('/companion')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

function resolveRequestOrigin(req: express.Request): string {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim();
  const forwardedHost = String(req.headers['x-forwarded-host'] || req.get('host') || '')
    .split(',')[0]
    .trim();
  const reqOrigin = forwardedHost ? `${forwardedProto}://${forwardedHost}` : undefined;
  return (process.env.APP_URL || reqOrigin || 'https://thereset.co.ke').replace(/\/$/, '');
}

// Dev vs Production Vite setup
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    // Inject dynamic OpenGraph & SEO metadata for HTML requests in dev/preview mode
    app.use(async (req, res, next) => {
      if (req.method !== 'GET') return next();
      const reqPath = req.path || '/';
      if (
        reqPath.startsWith('/api') ||
        reqPath.startsWith('/@') ||
        reqPath.startsWith('/src/') ||
        reqPath.startsWith('/node_modules/') ||
        reqPath.startsWith('/assets/') ||
        path.extname(reqPath)
      ) {
        return next();
      }
      const acceptHeader = String(req.headers.accept || '*/*');
      if (!acceptHeader.includes('text/html') && !acceptHeader.includes('*/*')) {
        return next();
      }

      try {
        const indexPath = path.join(__dirname, 'index.html');
        const rawTemplate = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const baseOrigin = resolveRequestOrigin(req);
        const { html, noindex } = await injectSeoMetadataAsync(transformed, reqPath, baseOrigin);
        if (noindex) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(html);
      } catch (err) {
        return next();
      }
    });

    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist'), { index: false }));
    app.get('*', async (req, res) => {
      const indexPath = path.join(__dirname, 'dist', 'index.html');
      try {
        const baseOrigin = resolveRequestOrigin(req);
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const { html, noindex } = await injectSeoMetadataAsync(rawHtml, req.path, baseOrigin);
        if (noindex) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(html);
      } catch (err) {
        res.sendFile(indexPath);
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`The Reset server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
