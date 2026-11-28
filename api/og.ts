import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';

const FIREBASE_PROJECT_ID = 'gen-lang-client-0273769010';
const FIREBASE_DB_ID = 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b';
const FIREBASE_API_KEY = 'AIzaSyALOaGYYhwTSLgt4XYmfXghcxNW5SWGjIU';

interface SeedMeta {
  slug: string;
  title: string;
  summary: string;
  category: string;
  readingTimeMinutes: number;
  publishedDate: string;
  authorName: string;
}

const CURATED_ARTICLES: SeedMeta[] = [
  {
    slug: 'reflecting-on-your-year-and-learning-from-experience',
    title: 'Reflecting on Your Year: A Practical Guide to Honest Life Review',
    summary:
      'A structured, non-judgmental framework for examining your past twelve months, extracting hard-won wisdom, and avoiding the trap of repeating old patterns.',
    category: 'Reflection',
    readingTimeMinutes: 7,
    publishedDate: '2026-10-15',
    authorName: 'The Reset Editorial Team',
  },
  {
    slug: 'setting-realistic-personal-goals',
    title: 'Setting Realistic Personal Goals Without Overwhelm',
    summary:
      'Why traditional goal setting collapses under everyday stress, and how to define goals anchored in identity, realistic capacity, and steady momentum.',
    category: 'Planning',
    readingTimeMinutes: 6,
    publishedDate: '2026-10-18',
    authorName: 'The Reset Editorial Team',
  },
  {
    slug: 'building-sustainable-habits',
    title: 'Building Sustainable Habits That Endure: The Small-Step Method',
    summary:
      'How to break the boom-and-bust cycle of personal change by shrinking initial friction and building identity-based behavioral loops.',
    category: 'Habits',
    readingTimeMinutes: 8,
    publishedDate: '2026-10-19',
    authorName: 'The Reset Editorial Team',
  },
  {
    slug: 'personal-accountability-and-supportive-communities',
    title: 'Personal Accountability: Why Growth Happens Faster in Community',
    summary:
      'The sociological and psychological reasons why isolation stunts personal momentum, and how intentional circles provide both safety and healthy challenge.',
    category: 'Community',
    readingTimeMinutes: 7,
    publishedDate: '2026-10-20',
    authorName: 'The Reset Editorial Team',
  },
  {
    slug: 'creating-a-90-day-personal-growth-plan',
    title: 'How to Build an Intentional 90-Day Personal Continuity Plan',
    summary:
      'Why annual plans are too distant and weekly plans are too tactical. Master the 90-day continuity cycle to maintain focus across all four seasons.',
    category: 'Planning',
    readingTimeMinutes: 9,
    publishedDate: '2026-10-21',
    authorName: 'The Reset Editorial Team',
  },
  {
    slug: 'financial-well-being-fundamentals',
    title: 'Financial Well-Being Fundamentals: Clarity, Cash Flow & Emergency Buffers',
    summary:
      'How to transition from financial avoidance to calm control through transparent numbers, realistic emergency reserves, and guilt-free intentional spending.',
    category: 'Financial Well-Being',
    readingTimeMinutes: 8,
    publishedDate: '2026-10-21',
    authorName: 'The Reset Editorial Team',
  },
  {
    slug: 'healthy-routines-and-sustainable-well-being',
    title: 'Healthy Daily Routines and Sustainable Physical Vitality',
    summary:
      'A grounded approach to physical well-being focused on restorative sleep, daily movement, and stress recovery rather than punishing fitness regimes.',
    category: 'Health & Vitality',
    readingTimeMinutes: 7,
    publishedDate: '2026-10-22',
    authorName: 'The Reset Editorial Team',
  },
];

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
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
        if (remaining.length > maxCharsPerLine) {
          lines.push(remaining.slice(0, maxCharsPerLine - 1).trimEnd() + '…');
        } else if (remaining) {
          lines.push(remaining);
        }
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

async function resolveArticleMeta(slug: string): Promise<SeedMeta | null> {
  const cleanSlug = decodeURIComponent(String(slug || '')).replace(/^\/+|\/+$/g, '');
  if (!cleanSlug) return null;

  const seed = CURATED_ARTICLES.find((a) => a.slug === cleanSlug);
  if (seed) return seed;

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
      const docFields = rows?.[0]?.document?.fields;
      if (docFields) {
        const obj: Record<string, any> = {};
        for (const [k, v] of Object.entries(docFields)) {
          obj[k] = fromFirestoreValue(v);
        }
        if (obj.title && (!obj.status || obj.status === 'published')) {
          return {
            slug: cleanSlug,
            title: String(obj.title),
            summary: String(obj.summary || obj.metaDescription || ''),
            category: String(obj.category || 'Reflection'),
            readingTimeMinutes: Number(obj.readingTimeMinutes || 5),
            publishedDate: String(obj.publishedDate || '2026-10-15'),
            authorName: String(obj.author?.name || 'The Reset Editorial Team'),
          };
        }
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function buildSvg(
  kicker: string,
  category: string,
  title: string,
  summary: string,
  metaLeft: string,
  metaRight: string
): string {
  let logoUri = '';
  try {
    const logoPath = path.join(process.cwd(), 'public', 'assets', 'aistudio', 'Luxury_Phoenix_Reset_Emblem_46546196.png');
    if (fs.existsSync(logoPath)) {
      logoUri = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;
    }
  } catch {
    // ignore
  }

  const titleLines = wrapText(title, 36, 3);
  const summaryLines = wrapText(summary, 66, 3);
  const titleLineHeight = 56;
  const titleStartY = titleLines.length <= 2 ? 225 : 205;
  const dividerY = titleStartY + titleLines.length * titleLineHeight + 16;
  const summaryStartY = dividerY + 42;

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="76" y="${titleStartY + idx * titleLineHeight}" fill="#F7F2EA" font-family="DejaVu Serif, Liberation Serif, Georgia, serif" font-size="46" font-weight="700">${escapeXml(line)}</text>`
    )
    .join('\n');

  const summarySvg = summaryLines
    .map(
      (line, idx) =>
        `<text x="76" y="${summaryStartY + idx * 34}" fill="#E9BBA7" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="24" font-weight="400">${escapeXml(line)}</text>`
    )
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="merlotBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2D151C"/>
      <stop offset="55%" stop-color="#542F3A"/>
      <stop offset="100%" stop-color="#3A1D26"/>
    </linearGradient>
    <radialGradient id="clayGlow" cx="0.88" cy="0.18" r="0.55">
      <stop offset="0%" stop-color="#C96B4B" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#C96B4B" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="logoClip"><circle cx="106" cy="96" r="30"/></clipPath>
  </defs>
  <rect width="1200" height="630" fill="url(#merlotBg)"/>
  <rect width="1200" height="630" fill="url(#clayGlow)"/>
  <rect x="28" y="28" width="1144" height="574" rx="22" fill="none" stroke="#D8B985" stroke-opacity="0.35" stroke-width="1.5"/>
  <rect x="28" y="28" width="10" height="574" rx="5" fill="#C96B4B"/>
  <circle cx="106" cy="96" r="32" fill="#3E212A" stroke="#D8B985" stroke-opacity="0.65" stroke-width="2"/>
  ${
    logoUri
      ? `<image href="${logoUri}" x="76" y="66" width="60" height="60" clip-path="url(#logoClip)" preserveAspectRatio="xMidYMid slice"/>`
      : `<text x="106" y="104" text-anchor="middle" fill="#D8B985" font-family="DejaVu Serif, serif" font-size="22" font-weight="700">TR</text>`
  }
  <text x="154" y="90" fill="#D8B985" font-family="Liberation Sans, sans-serif" font-size="16" font-weight="700" letter-spacing="3.5">${escapeXml(kicker.toUpperCase())}</text>
  <text x="154" y="114" fill="#F7F2EA" fill-opacity="0.85" font-family="Liberation Sans, sans-serif" font-size="15">A Space for Becoming · Your growth, in motion</text>
  <rect x="850" y="72" width="274" height="44" rx="22" fill="#C96B4B"/>
  <text x="987" y="100" text-anchor="middle" fill="#FFFFFF" font-family="Liberation Sans, sans-serif" font-size="15" font-weight="700" letter-spacing="1.5">${escapeXml(category.toUpperCase())}</text>
  ${titleSvg}
  <rect x="76" y="${dividerY}" width="112" height="4" rx="2" fill="#D8B985"/>
  ${summarySvg}
  <line x1="76" y1="528" x2="1124" y2="528" stroke="#D8B985" stroke-opacity="0.28" stroke-width="1"/>
  <text x="76" y="564" fill="#F7F2EA" fill-opacity="0.92" font-family="Liberation Sans, sans-serif" font-size="18" font-weight="700">${escapeXml(metaLeft)}</text>
  <text x="1124" y="564" text-anchor="end" fill="#D8B985" font-family="Liberation Sans, sans-serif" font-size="18" font-weight="700">${escapeXml(metaRight)}</text>
</svg>`;
}

export default async function handler(req: any, res: any) {
  try {
    const slug = String(req?.query?.slug || '').trim();
    const rawPath = String(req?.query?.path || (slug ? `/insights/${slug}` : '')).trim();
    if (rawPath) {
      const cleanPath = rawPath.split('?')[0].replace(/\/+/g, '/').replace(/\/$/, '') || '/';
      const snapKey =
        cleanPath === '/'
          ? 'home'
          : cleanPath.startsWith('/insights/')
          ? `article__${decodeURIComponent(cleanPath.replace('/insights/', '')).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120)}`
          : cleanPath.slice(1).replace(/[^a-zA-Z0-9_-]/g, '__').slice(0, 120);
      const snapCandidates = [
        path.join(process.cwd(), 'public', 'snapshots', `${snapKey}.png`),
        path.join(process.cwd(), 'dist', 'snapshots', `${snapKey}.png`),
      ];
      for (const snapPath of snapCandidates) {
        if (fs.existsSync(snapPath)) {
          res.setHeader('Content-Type', 'image/png');
          res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
          return res.status(200).send(fs.readFileSync(snapPath));
        }
      }
    }

    const article = slug ? await resolveArticleMeta(slug) : null;

    const kicker = 'THE RESET · THE COMMONS';
    const category = article?.category || String(req?.query?.category || 'Essays & Guides');
    const title = article?.title || String(req?.query?.title || 'A Space for Becoming — Your growth, in motion.');
    const summary =
      article?.summary ||
      String(
        req?.query?.summary ||
          'Grounded frameworks on honest reflection, sustainable habit design, financial well-being, and intentional life planning.'
      );
    const pubLabel = article?.publishedDate
      ? new Date(article.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      : '2026';
    const metaLeft = article
      ? `${article.authorName} · ${article.readingTimeMinutes} min read`
      : 'GROW · DISCOVER · CONNECT · MOVE';
    const metaRight = article ? `thereset.co.ke · ${pubLabel}` : 'thereset.co.ke';

    const svg = buildSvg(kicker, category, title, summary, metaLeft, metaRight);
    const fontFiles = [
      '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
      '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
      '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    ].filter((p) => {
      try {
        return fs.existsSync(p);
      } catch {
        return false;
      }
    });

    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: 1200 },
      font: {
        fontFiles,
        loadSystemFonts: true,
        defaultFontFamily: 'Liberation Sans',
      },
    });
    const pngBuffer = resvg.render().asPng();

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    return res.status(200).send(pngBuffer);
  } catch (err) {
    const fallback = path.join(process.cwd(), 'public', 'the-reset-preview.jpg');
    if (fs.existsSync(fallback)) {
      res.setHeader('Content-Type', 'image/jpeg');
      return res.send(fs.readFileSync(fallback));
    }
    return res.status(500).send('OG image generation failed');
  }
}
