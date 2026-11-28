import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';

const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

function normalizeSnapshotPath(rawPath: string): string {
  const withoutQuery = String(rawPath || '/').split('?')[0].split('#')[0].trim();
  const collapsed = withoutQuery.replace(/\/+/g, '/');
  let clean = collapsed === '/' ? '/' : collapsed.replace(/\/$/, '') || '/';
  if (clean === '/programme' || clean === '/experiences') clean = '/programmes';
  if (clean === '/organisations') clean = '/institutional';
  if (clean.startsWith('/admin') || clean.startsWith('/companion') || clean.startsWith('/api')) {
    return '/';
  }
  return clean;
}

function getSnapshotKey(normalizedPath: string): string {
  const clean = normalizeSnapshotPath(normalizedPath);
  if (clean === '/') return 'home';
  if (clean.startsWith('/insights/')) {
    const slug = decodeURIComponent(clean.replace('/insights/', ''));
    const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'article';
    return `article__${safeSlug}`;
  }
  return clean.slice(1).replace(/[^a-zA-Z0-9_-]/g, '__').slice(0, 120) || 'home';
}

const STATIC_ROUTE_FALLBACKS: Record<string, { category: string; title: string; summary: string }> = {
  '/': {
    category: 'Official Website',
    title: 'The Reset | A Space for Becoming — Your growth, in motion',
    summary:
      'A personal growth and development community combining guided experiences, practical learning, and accountability across GROW, DISCOVER, CONNECT, and MOVE.',
  },
  '/membership': {
    category: 'Membership',
    title: 'Community Access & Annual Membership (KES 1,000/yr)',
    summary:
      'Start with Free Community Access—no payment required—and voluntarily upgrade to The Reset Annual Membership for The 30-Day Reset and full member benefits.',
  },
  '/programmes': {
    category: 'Flagship Programme',
    title: 'Programmes & The 30-Day Reset',
    summary:
      'Structured development across four stages: Reflect, Rebuild, Restore, and Realign with a 90-day personal continuity plan.',
  },
  '/discover': {
    category: 'Four Pillars',
    title: 'GROW · DISCOVER · CONNECT · MOVE',
    summary:
      'Explore the four foundational community pillars shaping ongoing personal growth, dialogue, and intentional action at The Reset.',
  },
  '/conversations': {
    category: 'Conversation Series',
    title: 'IDENTITY: The Ship of Theseus',
    summary:
      'An ongoing conversation series exploring personal identity, change, continuity, and authenticity through transitions.',
  },
  '/institutional': {
    category: 'Organisational Services',
    title: 'Organisational Development & Learning',
    summary:
      'Tailored leadership workshops, structured growth programmes, retreats, and accountability frameworks for corporates, teams, and churches.',
  },
  '/community': {
    category: 'Community',
    title: 'Community Circles & Gatherings',
    summary:
      'Connect with peers through moderated circles, reading groups, workshops, and member gatherings.',
  },
  '/insights': {
    category: 'The Commons',
    title: 'The Commons — Essays & Practical Guides',
    summary:
      'Curated essays, book reflections, and practical guides across self-awareness, financial well-being, habits, and intentional living.',
  },
  '/about': {
    category: 'Philosophy',
    title: 'About The Reset — A Space for Becoming',
    summary:
      'Personal development is an ongoing practice supported by community, structured learning, MyReset digital tools, and intentional action.',
  },
  '/contact': {
    category: 'Connect',
    title: 'Contact & Institutional Inquiries',
    summary:
      'Reach out for annual membership questions, institutional partnerships, or community support.',
  },
  '/faq': {
    category: 'FAQ',
    title: 'Frequently Asked Questions | The Reset',
    summary:
      'Clear answers on Free Community Access, voluntary Annual Membership, The 30-Day Reset, MyReset, and M-Pesa verification.',
  },
};

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, maxCharsPerLine - 1) + '…');
        current = '';
      }
      if (lines.length === maxLines - 1) {
        const remaining = [current, ...words.slice(i + 1)].filter(Boolean).join(' ');
        lines.push(remaining.length > maxCharsPerLine ? remaining.slice(0, maxCharsPerLine - 1).trimEnd() + '…' : remaining);
        return lines;
      }
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function fromFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return val;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

async function resolveArticleMeta(slug: string) {
  const cleanSlug = decodeURIComponent(String(slug || '')).replace(/^\/+|\/+$/g, '');
  if (!cleanSlug) return null;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${encodeURIComponent(
      FIREBASE_DB_ID
    )}/documents:runQuery?key=${FIREBASE_API_KEY}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'slug' },
              op: 'EQUAL',
              value: { stringValue: cleanSlug },
            },
          },
          limit: 1,
        },
      }),
    });
    if (res.ok) {
      const rows = (await res.json()) as Array<{ document?: { fields?: Record<string, any> } }>;
      const fields = rows?.[0]?.document?.fields;
      if (fields) {
        const obj: Record<string, any> = {};
        for (const [k, v] of Object.entries(fields)) {
          obj[k] = fromFirestoreValue(v);
        }
        if (obj.title && (!obj.status || obj.status === 'published')) {
          return {
            title: String(obj.title),
            summary: String(obj.summary || obj.metaDescription || ''),
            category: String(obj.category || 'Reflection'),
            authorName: String(obj.author?.name || 'The Reset Editorial Team'),
            readingTimeMinutes: Number(obj.readingTimeMinutes || 5),
          };
        }
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function renderFallbackCard(category: string, title: string, summary: string, metaLeft: string): Buffer {
  let logoUri = '';
  try {
    const logoPath = path.join(process.cwd(), 'public', 'assets', 'aistudio', 'Luxury_Phoenix_Reset_Emblem_46546196.png');
    if (fs.existsSync(logoPath)) {
      logoUri = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;
    }
  } catch {}

  const titleLines = wrapText(title, 36, 3);
  const summaryLines = wrapText(summary, 66, 3);
  const titleLineHeight = 56;
  const titleStartY = titleLines.length <= 2 ? 225 : 205;
  const dividerY = titleStartY + titleLines.length * titleLineHeight + 16;
  const summaryStartY = dividerY + 42;

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="76" y="${titleStartY + idx * titleLineHeight}" fill="#F7F2EA" font-family="DejaVu Serif, Georgia, serif" font-size="46" font-weight="700">${escapeXml(line)}</text>`
    )
    .join('\n');

  const summarySvg = summaryLines
    .map(
      (line, idx) =>
        `<text x="76" y="${summaryStartY + idx * 34}" fill="#E9BBA7" font-family="Liberation Sans, sans-serif" font-size="24">${escapeXml(line)}</text>`
    )
    .join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2D151C"/>
        <stop offset="55%" stop-color="#542F3A"/>
        <stop offset="100%" stop-color="#3A1D26"/>
      </linearGradient>
      <clipPath id="clip"><circle cx="106" cy="96" r="30"/></clipPath>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect x="28" y="28" width="1144" height="574" rx="22" fill="none" stroke="#D8B985" stroke-opacity="0.35" stroke-width="1.5"/>
    <rect x="28" y="28" width="10" height="574" rx="5" fill="#C96B4B"/>
    <circle cx="106" cy="96" r="32" fill="#3E212A" stroke="#D8B985" stroke-opacity="0.65" stroke-width="2"/>
    ${
      logoUri
        ? `<image href="${logoUri}" x="76" y="66" width="60" height="60" clip-path="url(#clip)" preserveAspectRatio="xMidYMid slice"/>`
        : `<text x="106" y="104" text-anchor="middle" fill="#D8B985" font-family="DejaVu Serif, serif" font-size="22" font-weight="700">TR</text>`
    }
    <text x="154" y="90" fill="#D8B985" font-family="Liberation Sans, sans-serif" font-size="16" font-weight="700" letter-spacing="3.5">THE RESET · PAGE SNAPSHOT</text>
    <text x="154" y="114" fill="#F7F2EA" fill-opacity="0.85" font-family="Liberation Sans, sans-serif" font-size="15">A Space for Becoming · Your growth, in motion</text>
    <rect x="850" y="72" width="274" height="44" rx="22" fill="#C96B4B"/>
    <text x="987" y="100" text-anchor="middle" fill="#FFFFFF" font-family="Liberation Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="1.5">${escapeXml(category.toUpperCase())}</text>
    ${titleSvg}
    <rect x="76" y="${dividerY}" width="112" height="4" rx="2" fill="#D8B985"/>
    ${summarySvg}
    <line x1="76" y1="528" x2="1124" y2="528" stroke="#D8B985" stroke-opacity="0.28" stroke-width="1"/>
    <text x="76" y="564" fill="#F7F2EA" fill-opacity="0.92" font-family="Liberation Sans, sans-serif" font-size="18" font-weight="700">${escapeXml(metaLeft)}</text>
    <text x="1124" y="564" text-anchor="end" fill="#D8B985" font-family="Liberation Sans, sans-serif" font-size="18" font-weight="700">thereset.co.ke</text>
  </svg>`;

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: { loadSystemFonts: true, defaultFontFamily: 'Liberation Sans' },
  });
  return resvg.render().asPng();
}

export default async function handler(req: any, res: any) {
  try {
    const slugParam = String(req?.query?.slug || '').trim();
    const rawPath = slugParam
      ? `/insights/${slugParam}`
      : String(req?.query?.path || '/');
    const normalizedPath = normalizeSnapshotPath(rawPath);
    const key = getSnapshotKey(normalizedPath);

    // 1. Serve pre-rendered real browser page snapshot if present in public/snapshots or dist/snapshots
    const candidates = [
      path.join(process.cwd(), 'public', 'snapshots', `${key}.png`),
      path.join(process.cwd(), 'dist', 'snapshots', `${key}.png`),
    ];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        const buf = fs.readFileSync(filePath);
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
        return res.status(200).send(buf);
      }
    }

    // 2. Fallback for brand-new CMS/Firestore articles on serverless
    if (normalizedPath.startsWith('/insights/')) {
      const slug = normalizedPath.replace('/insights/', '');
      const article = await resolveArticleMeta(slug);
      if (article) {
        const png = renderFallbackCard(
          article.category,
          article.title,
          article.summary,
          `${article.authorName} · ${article.readingTimeMinutes} min read`
        );
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
        return res.status(200).send(png);
      }
    }

    const meta = STATIC_ROUTE_FALLBACKS[normalizedPath] || STATIC_ROUTE_FALLBACKS['/'];
    const png = renderFallbackCard(meta.category, meta.title, meta.summary, 'GROW · DISCOVER · CONNECT · MOVE');
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    return res.status(200).send(png);
  } catch {
    const homeSnap = path.join(process.cwd(), 'public', 'snapshots', 'home.png');
    if (fs.existsSync(homeSnap)) {
      res.setHeader('Content-Type', 'image/png');
      return res.status(200).send(fs.readFileSync(homeSnap));
    }
    return res.status(500).send('Snapshot unavailable');
  }
}
