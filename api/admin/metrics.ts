import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';
const TMP_TRANSACTIONS_FILE = '/tmp/thereset_payment_transactions.json';
const TMP_VIEWS_FILE = '/tmp/thereset_views.json';
const DEFAULT_ORGANIZER_EMAIL = 'thereset.startwiser@gmail.com';
const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

function readTmpArray(path: string): any[] {
  try {
    if (fs.existsSync(path)) {
      const parsed = JSON.parse(fs.readFileSync(path, 'utf-8'));
      return Array.isArray(parsed) ? parsed : [];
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

async function queryFirestore(collectionName: string, bearerToken: string): Promise<any[]> {
  if (!bearerToken || bearerToken.split('.').length !== 3) return [];
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIREBASE_DB_ID}/documents:runQuery?key=${FIREBASE_API_KEY}`;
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
      .map((r) => ({ id: String(r.document.name || '').split('/').pop() || '', ...fromFirestoreFields(r.document.fields) }));
  } catch {
    return [];
  }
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

    const authHeader = String(req.headers?.authorization || '');
    const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    const tmpRegs = readTmpArray(TMP_REGISTRATIONS_FILE);
    const tmpTx = readTmpArray(TMP_TRANSACTIONS_FILE);
    const [cloudRegs, cloudTx] = bearer
      ? await Promise.all([
          queryFirestore('registrations', bearer),
          queryFirestore('payment_transactions', bearer),
        ])
      : [[], []];

    const regMap = new Map<string, any>();
    [...tmpRegs, ...cloudRegs].forEach((r: any) => {
      const norm = String(r.normalizedEmail || r.email || '').trim().toLowerCase();
      if (norm) regMap.set(norm, r);
    });
    const registrations = Array.from(regMap.values());

    const txMap = new Map<string, any>();
    [...tmpTx, ...cloudTx].forEach((t: any) => {
      if (t?.txId) txMap.set(t.txId, t);
    });
    const transactions = Array.from(txMap.values());

    const regCount = registrations.length;
    const recordedViews = getTotalViews();
    const totalViews = Math.max(recordedViews, regCount);
    const conversionRate = totalViews > 0 ? Number(((regCount / totalViews) * 100).toFixed(1)) : 0;

    let freeParticipantsCount = 0;
    let pendingPaymentsCount = 0;
    let annualMembersCount = 0;
    let expiredMembersCount = 0;

    registrations.forEach((r: any) => {
      const s = r.status || 'community_participant';
      if (s === 'annual_member') annualMembersCount += 1;
      else if (s === 'pending_payment') pendingPaymentsCount += 1;
      else if (s === 'membership_expired') expiredMembersCount += 1;
      else freeParticipantsCount += 1;
    });

    const verifiedRevenue = transactions
      .filter((t: any) => t.status === 'verified')
      .reduce((sum: number, t: any) => sum + (Number(t.amount) || 1000), 0);

    const rawUser = (process.env.GMAIL_USER || DEFAULT_ORGANIZER_EMAIL).trim();
    const user = rawUser.replace(/^["']|["']$/g, '').trim();
    const rawPass = (process.env.GMAIL_APP_PASSWORD || '').trim().replace(/^["']|["']$/g, '').replace(/\s+/g, '');
    const hasAppPassword = Boolean(rawPass.length >= 8);
    const hasAccessToken = Boolean((process.env.GMAIL_ACCESS_TOKEN || '').trim().length > 10);

    return res.status(200).json({
      totalViews,
      totalRegistrations: regCount,
      freeParticipantsCount,
      pendingPaymentsCount,
      annualMembersCount,
      expiredMembersCount,
      verifiedRevenue,
      estimatedRevenue: verifiedRevenue,
      conversionRate,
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
      verifiedRevenue: 0,
      estimatedRevenue: 0,
      emailConnected: false,
      hasAppPassword: false,
      organizerEmail: 'thereset.startwiser@gmail.com',
      lastRegistration: null,
      error: err?.message,
    });
  }
}
