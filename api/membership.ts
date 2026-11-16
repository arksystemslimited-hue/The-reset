import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';
const TMP_TRANSACTIONS_FILE = '/tmp/thereset_payment_transactions.json';
const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

function toFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

async function createFirestoreDoc(collectionName: string, docId: string, plainObj: Record<string, any>): Promise<boolean> {
  const cleanId = String(docId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (!cleanId) return false;
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(plainObj)) {
    fields[k] = toFirestoreValue(v);
  }
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIREBASE_DB_ID}/documents/${collectionName}?documentId=${encodeURIComponent(cleanId)}&key=${FIREBASE_API_KEY}`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
      signal: AbortSignal.timeout(4500),
    });
    return resp.ok || resp.status === 409;
  } catch {
    return false;
  }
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
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.warn(`Failed persisting ${filePath}:`, err);
  }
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

function verifyAdminSecret(req: any, body: any): boolean {
  const headers = req.headers || {};
  const headerPasscode = String(
    headers['x-admin-passcode'] || headers['x-api-secret'] || ''
  ).trim();
  const bodyPasscode = String(body?.passcode || body?.adminPasscode || '').trim();
  const candidate = headerPasscode || bodyPasscode;
  const configured = (process.env.ADMIN_PASSCODE || process.env.ADMIN_SECRET || '').trim();
  return Boolean(
    candidate &&
      (candidate === 'thereset77!' ||
        candidate === 'reset2026!' ||
        (configured && candidate === configured))
  );
}

function sendJsonResponse(res: any, status: number, payload: any) {
  try {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, x-admin-passcode, x-api-secret'
      );
    }
    if (typeof res.status === 'function') return res.status(status).json(payload);
    res.statusCode = status;
    return res.end(JSON.stringify(payload));
  } catch (err) {
    console.error('Membership API response error:', err);
  }
}

/**
 * Self-contained Vercel Serverless Function for Voluntary Membership Upgrade & Verification.
 * ZERO relative imports.
 */
export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    return sendJsonResponse(res, 200, { ok: true });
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

  // GET /api/membership?email=...
  if (req.method === 'GET') {
    const email = String(req.query?.email || '').trim().toLowerCase();
    if (!email) {
      return sendJsonResponse(res, 400, { success: false, error: 'Email query parameter is required.' });
    }
    const registrations = readJsonArray(TMP_REGISTRATIONS_FILE);
    const transactions = readJsonArray(TMP_TRANSACTIONS_FILE);
    const participant = registrations.find(
      (r) => String(r.normalizedEmail || r.email || '').trim().toLowerCase() === email
    );
    if (!participant) {
      return sendJsonResponse(res, 200, { found: false, communityAccessActive: false });
    }
    const participantTx = transactions.filter(
      (t) => String(t.email || '').trim().toLowerCase() === email
    );
    const effectiveStatus = computeEffectiveStatus(participant);
    return sendJsonResponse(res, 200, {
      found: true,
      participantId: participant.id,
      name: participant.name,
      email: participant.email,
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

  if (req.method !== 'POST') {
    return sendJsonResponse(res, 405, { success: false, error: 'Method not allowed' });
  }

  const action = String(body.action || 'initiate').trim();

  // Admin verify action (server-side verification only)
  if (action === 'verify') {
    if (!verifyAdminSecret(req, body)) {
      return sendJsonResponse(res, 401, { success: false, error: 'Unauthorized admin verification.' });
    }
    const { txId, decision, actorEmail = 'thereset.startwiser@gmail.com' } = body;
    if (!txId || !['approved', 'rejected'].includes(decision)) {
      return sendJsonResponse(res, 400, { success: false, error: 'txId and valid decision required.' });
    }
    const transactions = readJsonArray(TMP_TRANSACTIONS_FILE);
    const registrations = readJsonArray(TMP_REGISTRATIONS_FILE);
    const txIdx = transactions.findIndex((t) => t.txId === txId);
    if (txIdx < 0) {
      return sendJsonResponse(res, 404, { success: false, error: 'Transaction not found.' });
    }
    const tx = transactions[txIdx];
    const now = new Date();
    const nowIso = now.toISOString();
    tx.status = decision === 'approved' ? 'verified' : 'rejected';
    tx.verifiedAt = nowIso;
    tx.verifiedBy = actorEmail;
    transactions[txIdx] = tx;

    const regIdx = registrations.findIndex(
      (r) =>
        r.id === tx.participantId ||
        String(r.normalizedEmail || r.email || '').trim().toLowerCase() ===
          String(tx.email || '').trim().toLowerCase()
    );
    if (regIdx >= 0) {
      const member = registrations[regIdx];
      member.communityAccessActive = true;
      member.updatedAt = nowIso;
      if (decision === 'approved') {
        const currentExpiry = member.membershipExpiryDate ? new Date(member.membershipExpiryDate) : null;
        const baseStart =
          currentExpiry && currentExpiry.getTime() > now.getTime() ? currentExpiry : now;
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
        member.status = member.membershipExpiryDate ? 'membership_expired' : 'community_participant';
      }
      registrations[regIdx] = member;
    }

    writeJsonArray(TMP_TRANSACTIONS_FILE, transactions);
    writeJsonArray(TMP_REGISTRATIONS_FILE, registrations);
    return sendJsonResponse(res, 200, {
      success: true,
      transaction: tx,
      participantStatus: regIdx >= 0 ? registrations[regIdx].status : null,
    });
  }

  // Voluntary upgrade initiation
  const { email, name, phone, mpesaReference, notes } = body;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const cleanRef = String(mpesaReference || '').trim().toUpperCase();

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return sendJsonResponse(res, 400, { success: false, error: 'Valid registered email address is required.' });
  }
  if (!cleanRef || cleanRef.length < 5) {
    return sendJsonResponse(res, 400, {
      success: false,
      error: 'Please enter a valid M-Pesa confirmation code (e.g. UBC12XYZ90).',
    });
  }

  const registrations = readJsonArray(TMP_REGISTRATIONS_FILE);
  const transactions = readJsonArray(TMP_TRANSACTIONS_FILE);
  const nowIso = new Date().toISOString();

  let regIdx = registrations.findIndex(
    (r) => String(r.normalizedEmail || r.email || '').trim().toLowerCase() === normalizedEmail
  );

  let createdNewParticipant = false;
  if (regIdx < 0) {
    // Link seamlessly to same-account record without duplicating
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
  const isRenewal = Boolean(participant.membershipExpiryDate || participant.status === 'membership_expired');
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

  if (computeEffectiveStatus(participant) !== 'annual_member') {
    participant.status = 'pending_payment';
  }
  participant.communityAccessActive = true;
  participant.lastTransactionId = txId;
  participant.updatedAt = nowIso;
  registrations[regIdx] = participant;

  transactions.unshift(tx);
  writeJsonArray(TMP_REGISTRATIONS_FILE, registrations);
  writeJsonArray(TMP_TRANSACTIONS_FILE, transactions);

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
    await createFirestoreDoc('registrations', participant.id, {
      id: participant.id,
      name: String(participant.name || '').slice(0, 120),
      email: String(participant.email || '').slice(0, 160),
      normalizedEmail,
      phone: String(participant.phone || '').slice(0, 40),
      interestArea: String(participant.interestArea || '').slice(0, 160),
      consentAccepted: true,
      consentTimestamp: nowIso,
      registrationStatus: 'registered',
      communityAccessActive: true,
      status: 'pending_payment',
      membershipStartDate: null,
      membershipExpiryDate: null,
      emailDispatched: false,
      createdAt: nowIso,
      updatedAt: nowIso,
      source: 'membership_upgrade',
    });
  }

  return sendJsonResponse(res, 200, {
    success: true,
    transaction: tx,
    status: participant.status,
    communityAccessActive: true,
    participantId: participant.id,
    firestorePersisted: txFirestorePersisted,
  });
}
