import fs from 'fs';

const TMP_ARTICLES_FILE = '/tmp/thereset_articles.json';
const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

function fromFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return val;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const vals = val.arrayValue?.values;
    return Array.isArray(vals) ? vals.map(fromFirestoreValue) : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function readTmpArticles(): any[] {
  try {
    if (fs.existsSync(TMP_ARTICLES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_ARTICLES_FILE, 'utf-8'));
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {}
  return [];
}

async function queryFirestoreArticles(slug?: string): Promise<any[]> {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${encodeURIComponent(
      FIREBASE_DB_ID
    )}/documents:runQuery?key=${FIREBASE_API_KEY}`;

    const structuredQuery: any = {
      from: [{ collectionId: 'articles' }],
    };
    if (slug) {
      structuredQuery.where = {
        fieldFilter: {
          field: { fieldPath: 'slug' },
          op: 'EQUAL',
          value: { stringValue: slug },
        },
      };
      structuredQuery.limit = 1;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery }),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return [];
    const rows = (await res.json()) as any[];
    if (!Array.isArray(rows)) return [];

    return rows
      .filter((r) => r?.document?.fields)
      .map((r) => {
        const out: Record<string, any> = {};
        for (const [k, v] of Object.entries(r.document.fields)) {
          out[k] = fromFirestoreValue(v);
        }
        return out;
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
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-passcode');

    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    if (req.method === 'GET') {
      const slug = String(req?.query?.slug || '').trim();
      const includeDrafts = String(req?.query?.all || '') === '1';
      const [cloudList, tmpList] = await Promise.all([
        queryFirestoreArticles(slug || undefined),
        Promise.resolve(readTmpArticles()),
      ]);

      const bySlug = new Map<string, any>();
      for (const a of tmpList) {
        if (a?.slug) bySlug.set(a.slug, a);
      }
      for (const a of cloudList) {
        if (a?.slug) bySlug.set(a.slug, a);
      }

      const list = Array.from(bySlug.values()).filter(
        (a) => includeDrafts || !a?.status || a.status === 'published'
      );

      if (slug) {
        const found = list.find((a) => a.slug === slug);
        if (!found) return res.status(404).json({ error: 'Article not found' });
        return res.status(200).json({ article: found });
      }

      return res.status(200).json({ articles: list });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const { article } = body;
      if (!article || !article.slug || !article.title) {
        return res.status(400).json({ error: 'Article with slug and title is required' });
      }

      const current = readTmpArticles();
      const idx = current.findIndex((a) => a?.id === article.id || a?.slug === article.slug);
      if (idx >= 0) current[idx] = { ...current[idx], ...article };
      else current.unshift(article);
      fs.writeFileSync(TMP_ARTICLES_FILE, JSON.stringify(current, null, 2));

      return res.status(200).json({ success: true, article });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Articles API error' });
  }
}
