import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INSIGHTS_ARTICLES, InsightArticle } from './src/data/insightsData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface RouteSeoInfo {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageType?: string;
  ogImageAlt?: string;
  articleMeta?: {
    publishedTime?: string;
    modifiedTime?: string;
    section?: string;
    author?: string;
  };
  noindex?: boolean;
  jsonLd?: Record<string, any>;
  semanticContentSnippet?: string;
}

function escapeAttr(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// -------------------------------------------------------------
// Article Lookup across Seed, Local JSON & Firestore REST
// -------------------------------------------------------------

const firestoreArticleCache = new Map<string, { article: InsightArticle | null; cachedAt: number }>();

function getFirebaseRestConfig(): { projectId: string; firestoreDatabaseId: string; apiKey: string } | null {
  try {
    const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
      if (parsed?.projectId && parsed?.apiKey) {
        return {
          projectId: String(parsed.projectId),
          firestoreDatabaseId: String(parsed.firestoreDatabaseId || '(default)'),
          apiKey: String(parsed.apiKey),
        };
      }
    }
  } catch {
    // ignore
  }
  return {
    projectId: 'gen-lang-client-0273769010',
    firestoreDatabaseId: 'ai-studio-theresetguided30-6773d512-b9d2-48a8-8a80-f983af0cda6b',
    apiKey: '',
  };
}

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
    const fields = val.mapValue?.fields || {};
    const obj: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      obj[k] = fromFirestoreValue(v);
    }
    return obj;
  }
  return undefined;
}

function normalizeArticleRecord(raw: any): InsightArticle | null {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.status && raw.status !== 'published') return null;
  if (!raw.slug || !raw.title) return null;

  const summary = String(raw.summary || raw.metaDescription || 'A practical reflection guide by The Reset.');
  const publishedDate = String(raw.publishedDate || raw.createdAt?.slice(0, 10) || '2026-10-15');
  const updatedDate = String(raw.updatedDate || raw.updatedAt?.slice(0, 10) || publishedDate);

  return {
    slug: String(raw.slug),
    title: String(raw.title),
    metaTitle: String(raw.metaTitle || `${raw.title} | The Reset`),
    metaDescription: String(raw.metaDescription || summary),
    summary,
    category: (raw.category || 'Reflection') as InsightArticle['category'],
    readingTimeMinutes: Number(raw.readingTimeMinutes || 5),
    publishedDate,
    updatedDate,
    author: {
      name: String(raw.author?.name || 'The Reset Editorial Team'),
      role: String(raw.author?.role || 'Curators of Reflective Living & Personal Growth'),
    },
    keywords: Array.isArray(raw.keywords) ? raw.keywords.map(String) : ['The Reset', 'personal growth'],
    keyTakeaways: Array.isArray(raw.keyTakeaways) ? raw.keyTakeaways.map(String) : [],
    contentSections: Array.isArray(raw.contentSections) ? raw.contentSections : [],
    relatedSlugs: Array.isArray(raw.relatedSlugs) ? raw.relatedSlugs.map(String) : [],
  };
}

export function resolveArticleSync(slug: string): InsightArticle | null {
  const cleanSlug = decodeURIComponent(String(slug || '')).replace(/^\/+|\/+$/g, '');
  if (!cleanSlug) return null;

  // 1. Check curated seed library
  const seed = INSIGHTS_ARTICLES.find((a) => a.slug === cleanSlug);
  if (seed) return seed;

  // 2. Check local synced articles.json (saved via Admin CMS / API)
  try {
    const articlesJsonPath = path.join(__dirname, 'data', 'articles.json');
    if (fs.existsSync(articlesJsonPath)) {
      const parsed = JSON.parse(fs.readFileSync(articlesJsonPath, 'utf-8'));
      if (Array.isArray(parsed)) {
        const match = parsed.find((a) => a?.slug === cleanSlug && (!a.status || a.status === 'published'));
        const normalized = normalizeArticleRecord(match);
        if (normalized) return normalized;
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export async function resolveArticleForSeo(slug: string): Promise<InsightArticle | null> {
  const cleanSlug = decodeURIComponent(String(slug || '')).replace(/^\/+|\/+$/g, '');
  if (!cleanSlug) return null;

  const syncMatch = resolveArticleSync(cleanSlug);
  if (syncMatch) return syncMatch;

  // Check in-memory short TTL cache for Firestore articles
  const cached = firestoreArticleCache.get(cleanSlug);
  if (cached && Date.now() - cached.cachedAt < 60_000) {
    return cached.article;
  }

  // 3. Query public Firestore REST API for published CMS / member-submitted articles
  const cfg = getFirebaseRestConfig();
  if (!cfg) return null;

  try {
    const queryUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${encodeURIComponent(
      cfg.firestoreDatabaseId
    )}/documents:runQuery${cfg.apiKey ? `?key=${encodeURIComponent(cfg.apiKey)}` : ''}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(queryUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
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
    clearTimeout(timer);

    if (res.ok) {
      const rows = (await res.json()) as Array<{ document?: { fields?: Record<string, any> } }>;
      for (const row of rows) {
        if (row.document?.fields) {
          const obj: Record<string, any> = {};
          for (const [k, v] of Object.entries(row.document.fields)) {
            obj[k] = fromFirestoreValue(v);
          }
          const normalized = normalizeArticleRecord(obj);
          if (normalized) {
            firestoreArticleCache.set(cleanSlug, { article: normalized, cachedAt: Date.now() });
            return normalized;
          }
        }
      }
    }
  } catch {
    // Non-blocking fallback if Firestore REST times out or is unreachable
  }

  firestoreArticleCache.set(cleanSlug, { article: null, cachedAt: Date.now() });
  return null;
}

function snapshotImageFor(origin: string, targetPath: string): string {
  const clean = String(targetPath || '/').split('?')[0].replace(/\/+/g, '/').replace(/\/$/, '') || '/';
  return `${origin}/api/snapshot?path=${encodeURIComponent(clean)}`;
}

function buildArticleSeoInfo(article: InsightArticle, origin: string): RouteSeoInfo {
  const ogImageUrl = snapshotImageFor(origin, `/insights/${article.slug}`);
  const articleUrl = `${origin}/insights/${article.slug}`;
  const canonicalUrl = `https://thereset.co.ke/insights/${article.slug}`;
  const publishedIso = article.publishedDate.includes('T')
    ? article.publishedDate
    : `${article.publishedDate}T08:00:00+03:00`;
  const modifiedIso = (article.updatedDate || article.publishedDate).includes('T')
    ? article.updatedDate
    : `${article.updatedDate || article.publishedDate}T08:00:00+03:00`;

  return {
    title: `${article.metaTitle} | The Commons`,
    description: article.metaDescription || article.summary,
    canonicalUrl: origin.includes('thereset.co.ke') ? canonicalUrl : articleUrl,
    ogType: 'article',
    ogImage: ogImageUrl,
    ogImageType: 'image/png',
    ogImageAlt: `${article.title} — Page Snapshot | The Reset`,
    articleMeta: {
      publishedTime: publishedIso,
      modifiedTime: modifiedIso,
      section: article.category,
      author: article.author?.name || 'The Reset Editorial Team',
    },
    noindex: false,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.metaDescription || article.summary,
      image: [ogImageUrl],
      datePublished: publishedIso,
      dateModified: modifiedIso,
      articleSection: article.category,
      mainEntityOfPage: canonicalUrl,
      author: {
        '@type': 'Organization',
        name: article.author?.name || 'The Reset Editorial Team',
        url: 'https://thereset.co.ke',
      },
      publisher: {
        '@type': 'Organization',
        name: 'The Reset',
        url: 'https://thereset.co.ke',
        logo: {
          '@type': 'ImageObject',
          url: 'https://thereset.co.ke/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png',
        },
      },
      keywords: (article.keywords || []).join(', '),
    },
    semanticContentSnippet: `
      <h1>${escapeHtml(article.title)}</h1>
      <p><strong>Category:</strong> ${escapeHtml(article.category)} | <strong>Published:</strong> ${escapeHtml(article.publishedDate)} | <strong>Author:</strong> ${escapeHtml(article.author?.name || 'The Reset Editorial Team')}</p>
      <p>${escapeHtml(article.summary)}</p>
      ${
        article.keyTakeaways?.length
          ? `<h2>Key Takeaways</h2><ul>${article.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>`
          : ''
      }
    `,
  };
}

function getStaticRouteSeo(cleanPath: string, origin: string): RouteSeoInfo {
  const homeSnapshotUrl = snapshotImageFor(origin, '/');

  // 1. Private / noindex routes
  if (cleanPath.startsWith('/admin')) {
    return {
      title: 'Admin Portal | The Reset',
      description: 'Administration portal for The Reset.',
      canonicalUrl: `${origin}/admin`,
      ogType: 'website',
      ogImage: homeSnapshotUrl,
      ogImageType: 'image/png',
      noindex: true,
    };
  }

  if (cleanPath.startsWith('/companion')) {
    return {
      title: 'MyReset | Digital Personal Development Environment | The Reset',
      description: 'Personal growth workspace, reflection, planning, and accountability.',
      canonicalUrl: `${origin}/companion`,
      ogType: 'website',
      ogImage: homeSnapshotUrl,
      ogImageType: 'image/png',
      noindex: true,
    };
  }

  // 3. Annual Membership (/membership)
  if (cleanPath === '/membership') {
    return {
      title: 'Community Access & Annual Membership | The Reset',
      description:
        'Begin with Free Community Access—no payment required—and voluntarily upgrade to The Reset Annual Membership (KES 1,000/year) when ready for The 30-Day Reset and full member benefits.',
      canonicalUrl: `${origin}/membership`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/membership'),
      ogImageType: 'image/png',
      ogImageAlt: 'Community Access & Annual Membership — Live Page Snapshot | The Reset',
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'The Reset Annual Membership',
        description:
          'Voluntary annual membership upgrade from Free Community Access: official status, full MyReset member benefits, selected member conversations, and one annual participation in The 30-Day Reset.',
        brand: {
          '@type': 'Organization',
          name: 'The Reset',
          url: 'https://thereset.co.ke',
        },
        offers: {
          '@type': 'Offer',
          price: '1000',
          priceCurrency: 'KES',
          url: 'https://thereset.co.ke/membership',
          availability: 'https://schema.org/InStock',
        },
      },
      semanticContentSnippet: `
        <h1>Free Community Access &amp; The Reset Annual Membership — KES 1,000 / Year</h1>
        <p>Join The Reset for free to experience our community, four pillars, open conversations, and introductory MyReset workspace. Voluntarily upgrade to Annual Membership (KES 1,000/year) for official member status, workshop discounts, and one annual participation in the flagship 30-Day Reset.</p>
      `,
    };
  }

  // 4. Programmes & The 30-Day Reset (/programmes, /experiences, /programme)
  if (cleanPath === '/programmes' || cleanPath === '/experiences' || cleanPath === '/programme') {
    return {
      title: 'Programmes & The 30-Day Reset | The Reset',
      description:
        'Explore The Reset programmes including the flagship 30-Day Reset (included in Annual Membership): Reflect, Rebuild, Restore, and Realign with a 90-day continuity plan.',
      canonicalUrl: `${origin}/programmes`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/programmes'),
      ogImageType: 'image/png',
      ogImageAlt: 'Programmes & The 30-Day Reset — Live Page Snapshot | The Reset',
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: 'The 30-Day Reset — Flagship Programme',
        description:
          'A structured four-stage personal development experience (Reflect, Rebuild, Restore, Realign) included once per year in The Reset Annual Membership.',
        provider: {
          '@type': 'Organization',
          name: 'The Reset',
          sameAs: 'https://thereset.co.ke',
        },
        offers: {
          '@type': 'Offer',
          price: '1000',
          priceCurrency: 'KES',
          description: 'Included in The Reset Annual Membership (KES 1,000 / year)',
          availability: 'https://schema.org/InStock',
        },
      },
      semanticContentSnippet: `
        <h1>The 30-Day Reset & Personal Development Programmes</h1>
        <p>The 30-Day Reset is included once per year in your KES 1,000 Annual Membership and serves as a structured starting point across four stages:</p>
        <ol>
          <li>REFLECT — Review experiences, recognise patterns, and develop greater self-awareness.</li>
          <li>REBUILD — Strengthen practical foundations including financial well-being, budgeting, saving, and personal planning.</li>
          <li>RESTORE — Focus on health, routines, rest, sustainable habits, and personal well-being.</li>
          <li>REALIGN — Clarify priorities, make intentional decisions, and establish a practical 90-day continuity plan.</li>
        </ol>
      `,
    };
  }

  // 5. Conversations (/conversations)
  if (cleanPath === '/conversations') {
    return {
      title: 'Conversations — IDENTITY: The Ship of Theseus | The Reset',
      description:
        'An ongoing conversation series exploring personal identity, change, continuity, and authenticity through transitions.',
      canonicalUrl: `${origin}/conversations`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/conversations'),
      ogImageType: 'image/png',
      ogImageAlt: 'Conversations — IDENTITY: The Ship of Theseus — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Reset Conversations — IDENTITY: The Ship of Theseus</h1>
        <p>Exploring change, continuity, values, and authentic becoming through moderated small-group reflection and community dialogue.</p>
      `,
    };
  }

  // 6. Institutional Services (/institutional, /organisations)
  if (cleanPath === '/institutional' || cleanPath === '/organisations') {
    return {
      title: 'Organisational Development & Learning | The Reset',
      description:
        'Tailored personal and leadership development, team alignment, well-being programmes, and retreats for corporates, churches, and faith-based organisations.',
      canonicalUrl: `${origin}/institutional`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/institutional'),
      ogImageType: 'image/png',
      ogImageAlt: 'Organisational Development & Learning — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Reset | Organisational Development & Learning</h1>
        <p>Custom workshops, structured growth programmes, retreats, and accountability frameworks for corporates, teams, churches, and faith-based organisations.</p>
      `,
    };
  }

  // 7. Contact (/contact)
  if (cleanPath === '/contact') {
    return {
      title: 'Contact & Institutional Inquiries | The Reset',
      description:
        'Connect with The Reset for annual membership inquiries, corporate or church engagements, and community support.',
      canonicalUrl: `${origin}/contact`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/contact'),
      ogImageType: 'image/png',
      ogImageAlt: 'Contact & Institutional Inquiries — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>Contact The Reset</h1>
        <p>Reach out for institutional workshops, church engagements, or membership questions via email at thereset.startwiser@gmail.com or WhatsApp on +254 708 649 608.</p>
      `,
    };
  }

  // 8. About & Discover (/about, /discover)
  if (cleanPath === '/about') {
    return {
      title: 'About The Reset | A Space for Becoming',
      description:
        'The Reset is a personal growth and development community combining guided experiences, practical learning, and accountability across GROW, DISCOVER, CONNECT, and MOVE.',
      canonicalUrl: `${origin}/about`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/about'),
      ogImageType: 'image/png',
      ogImageAlt: 'About The Reset — Live Page Snapshot',
      noindex: false,
      semanticContentSnippet: `
        <h1>About The Reset — A Space for Becoming</h1>
        <p>Personal development is an ongoing practice supported by community, structured learning, MyReset digital tools, and intentional action.</p>
      `,
    };
  }

  if (cleanPath === '/discover') {
    return {
      title: 'The Four Pillars | Discover The Reset',
      description:
        'Explore GROW, DISCOVER, CONNECT, and MOVE—the four foundational pillars of The Reset personal growth community.',
      canonicalUrl: `${origin}/discover`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/discover'),
      ogImageType: 'image/png',
      ogImageAlt: 'The Four Pillars — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Four Pillars of The Reset</h1>
        <ul>
          <li>GROW — Develop personally, professionally and practically.</li>
          <li>DISCOVER — Explore identity, purpose, interests and new perspectives.</li>
          <li>CONNECT — Build meaningful relationships, conversations and community.</li>
          <li>MOVE — Translate reflection and learning into intentional action.</li>
        </ul>
      `,
    };
  }

  // 9. Community Route (/community)
  if (cleanPath === '/community') {
    return {
      title: 'Community Circles & Gatherings | The Reset',
      description:
        'Connect with peers through circles, workshops, reading groups, and member gatherings inside The Reset community.',
      canonicalUrl: `${origin}/community`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/community'),
      ogImageType: 'image/png',
      ogImageAlt: 'Community Circles & Gatherings — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Reset Community & Accountability Circles</h1>
        <p>Meaningful relationships, moderated conversations, and peer accountability circles supporting long-term growth.</p>
      `,
    };
  }

  // 10. Insights / The Commons Route (/insights)
  if (cleanPath === '/insights') {
    return {
      title: 'The Commons | Essays & Practical Guides | The Reset',
      description:
        'Explore evidence-based guides on reflection, realistic personal goal setting, sustainable daily habits, financial well-being, and 90-day continuity planning.',
      canonicalUrl: `${origin}/insights`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/insights'),
      ogImageType: 'image/png',
      ogImageAlt: 'The Commons Library — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Commons — Essays & Practical Guides</h1>
        <p>Curated essays and actionable personal growth guides across self-awareness, financial well-being, routines, and intentional living.</p>
      `,
    };
  }

  // 11. FAQ Route (/faq)
  if (cleanPath === '/faq') {
    return {
      title: 'Frequently Asked Questions | The Reset',
      description:
        'Find clear answers about Free Community Access, voluntary Annual Membership (KES 1,000/year), The 30-Day Reset, MyReset, Conversations, M-Pesa verification, and institutional services.',
      canonicalUrl: `${origin}/faq`,
      ogType: 'website',
      ogImage: snapshotImageFor(origin, '/faq'),
      ogImageType: 'image/png',
      ogImageAlt: 'Frequently Asked Questions — Live Page Snapshot | The Reset',
      noindex: false,
      semanticContentSnippet: `
        <h1>Frequently Asked Questions About The Reset</h1>
        <h2>Do I have to pay to join The Reset?</h2>
        <p>No. Free Community Access is open to everyone at zero cost. Voluntary Annual Membership (KES 1,000 per year) is available via M-Pesa Paybill 542542, Account 02407742106150 when you are ready for The 30-Day Reset and full member benefits.</p>
        <h2>How can I reach support?</h2>
        <p>WhatsApp +254 708 649 608 or email thereset.startwiser@gmail.com.</p>
      `,
    };
  }

  // Default: Homepage (/)
  return {
    title: 'The Reset | A Space for Becoming — Your growth, in motion',
    description:
      'Your growth, in motion. Join The Reset free to experience community pillars, open conversations, MyReset & optional Annual Membership.',
    canonicalUrl: `${origin}/`,
    ogType: 'website',
    ogImage: homeSnapshotUrl,
    ogImageType: 'image/png',
    ogImageAlt: 'The Reset Homepage — Live Page Snapshot',
    noindex: false,
    semanticContentSnippet: `
      <h1>The Reset | A Space for Becoming</h1>
      <p>Start with Free Community Access—no payment required. A personal growth and development community bringing individuals together through meaningful experiences, practical learning, and intentional action across GROW, DISCOVER, CONNECT, and MOVE.</p>
      <p>"Your growth, in motion."</p>
    `,
  };
}

export function getRouteSeo(reqPath: string, baseOrigin?: string): RouteSeoInfo {
  const cleanPath = reqPath.split('?')[0].replace(/\/$/, '') || '/';
  const origin = (baseOrigin || process.env.APP_URL || 'https://thereset.co.ke').replace(/\/$/, '');

  if (cleanPath.startsWith('/insights/')) {
    const slug = cleanPath.replace('/insights/', '');
    const article = resolveArticleSync(slug);
    if (article) {
      return buildArticleSeoInfo(article, origin);
    }
  }

  return getStaticRouteSeo(cleanPath, origin);
}

export async function getRouteSeoAsync(reqPath: string, baseOrigin?: string): Promise<RouteSeoInfo> {
  const cleanPath = reqPath.split('?')[0].replace(/\/$/, '') || '/';
  const origin = (baseOrigin || process.env.APP_URL || 'https://thereset.co.ke').replace(/\/$/, '');

  if (cleanPath.startsWith('/insights/')) {
    const slug = cleanPath.replace('/insights/', '');
    const article = await resolveArticleForSeo(slug);
    if (article) {
      return buildArticleSeoInfo(article, origin);
    }
  }

  return getStaticRouteSeo(cleanPath, origin);
}

function applySeoToHtml(html: string, seo: RouteSeoInfo, origin: string): { html: string; noindex: boolean } {
  const resolvedOgImage = seo.ogImage.replace(
    'https://thereset.co.ke/api/snapshot',
    `${origin}/api/snapshot`
  );
  const ogImageType =
    seo.ogImageType ||
    (resolvedOgImage.includes('/api/snapshot') || resolvedOgImage.includes('/api/og') || resolvedOgImage.endsWith('.png')
      ? 'image/png'
      : 'image/jpeg');
  const ogImageAlt = seo.ogImageAlt || 'The Reset — A Space for Becoming. Your growth, in motion.';

  let processed = html;

  // Replace Title
  processed = processed.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);

  // Replace Meta Description
  processed = processed.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`
  );

  // Replace Canonical Link
  processed = processed.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}" />`
  );

  // Replace OpenGraph Title, Description, URL, Type, Image, Image Type, Image Alt
  processed = processed.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeAttr(seo.canonicalUrl)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeAttr(seo.ogType)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeAttr(resolvedOgImage)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:secure_url" content="${escapeAttr(resolvedOgImage)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:type" content="${escapeAttr(ogImageType)}" />`
  );
  processed = processed.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeAttr(ogImageAlt)}" />`
  );

  // Replace Twitter Title, Description, Image & Image Alt
  processed = processed.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`
  );
  processed = processed.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`
  );
  processed = processed.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeAttr(resolvedOgImage)}" />`
  );
  processed = processed.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeAttr(ogImageAlt)}" />`
  );

  // Inject Article-specific OpenGraph tags (published_time, modified_time, section, author)
  if (seo.ogType === 'article' && seo.articleMeta) {
    const articleTags: string[] = [];
    if (seo.articleMeta.publishedTime) {
      articleTags.push(
        `  <meta property="article:published_time" content="${escapeAttr(seo.articleMeta.publishedTime)}" />`
      );
    }
    if (seo.articleMeta.modifiedTime) {
      articleTags.push(
        `  <meta property="article:modified_time" content="${escapeAttr(seo.articleMeta.modifiedTime)}" />`
      );
    }
    if (seo.articleMeta.section) {
      articleTags.push(
        `  <meta property="article:section" content="${escapeAttr(seo.articleMeta.section)}" />`
      );
    }
    if (seo.articleMeta.author) {
      articleTags.push(
        `  <meta property="article:author" content="${escapeAttr(seo.articleMeta.author)}" />`
      );
    }
    if (articleTags.length > 0) {
      processed = processed.replace('</head>', `${articleTags.join('\n')}\n  </head>`);
    }
  }

  // Handle Noindex if route is private
  if (seo.noindex) {
    if (!processed.includes('name="robots"')) {
      processed = processed.replace(
        '</head>',
        '  <meta name="robots" content="noindex, nofollow" />\n  </head>'
      );
    }
  }

  // Inject route-specific JSON-LD if present
  if (seo.jsonLd) {
    const jsonLdScript = `\n  <script type="application/ld+json">\n  ${JSON.stringify(seo.jsonLd, null, 2)}\n  </script>`;
    processed = processed.replace('</head>', `${jsonLdScript}\n  </head>`);
  }

  // Inject noscript semantic content for search crawlers/answer engines
  if (seo.semanticContentSnippet) {
    const noscript = `\n    <noscript>\n      <div style="padding:20px;max-width:800px;margin:0 auto;font-family:sans-serif;">\n        ${seo.semanticContentSnippet}\n      </div>\n    </noscript>`;
    processed = processed.replace('</body>', `${noscript}\n  </body>`);
  }

  return { html: processed, noindex: !!seo.noindex };
}

export function injectSeoMetadata(
  html: string,
  reqPath: string,
  baseOrigin?: string
): { html: string; noindex: boolean } {
  const origin = (baseOrigin || process.env.APP_URL || 'https://thereset.co.ke').replace(/\/$/, '');
  const seo = getRouteSeo(reqPath, origin);
  return applySeoToHtml(html, seo, origin);
}

export async function injectSeoMetadataAsync(
  html: string,
  reqPath: string,
  baseOrigin?: string
): Promise<{ html: string; noindex: boolean }> {
  const origin = (baseOrigin || process.env.APP_URL || 'https://thereset.co.ke').replace(/\/$/, '');
  const seo = await getRouteSeoAsync(reqPath, origin);
  return applySeoToHtml(html, seo, origin);
}
