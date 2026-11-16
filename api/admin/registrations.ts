import fs from 'fs';

const TMP_REGISTRATIONS_FILE = '/tmp/thereset_registrations.json';
const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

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

async function queryFirestoreRegistrations(bearerToken: string): Promise<any[]> {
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
          from: [{ collectionId: 'registrations' }],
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
        return { id: docId, ...fromFirestoreFields(r.document.fields) };
      });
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

    let tmpList: any[] = [];
    try {
      if (fs.existsSync(TMP_REGISTRATIONS_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(TMP_REGISTRATIONS_FILE, 'utf-8'));
        if (Array.isArray(parsed)) tmpList = parsed;
      }
    } catch {}

    const authHeader = String(req.headers?.authorization || '');
    const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
    const cloudList = bearer ? await queryFirestoreRegistrations(bearer) : [];

    const byEmail = new Map<string, any>();
    [...tmpList, ...cloudList].forEach((r: any) => {
      const norm = String(r.normalizedEmail || r.email || '').trim().toLowerCase();
      if (norm) byEmail.set(norm, r);
    });

    const merged = Array.from(byEmail.values()).sort(
      (a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );

    return res.status(200).json({
      success: true,
      registrations: merged,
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
