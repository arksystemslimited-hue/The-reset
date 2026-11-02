import { INSIGHTS_ARTICLES, InsightArticle } from './src/data/insightsData.ts';

export interface RouteSeoInfo {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogImage: string;
  noindex?: boolean;
  jsonLd?: Record<string, any>;
  semanticContentSnippet?: string;
}

export function getRouteSeo(reqPath: string): RouteSeoInfo {
  const cleanPath = reqPath.split('?')[0].replace(/\/$/, '') || '/';

  // 1. Private / noindex routes
  if (cleanPath.startsWith('/admin')) {
    return {
      title: 'Admin Portal | The Reset',
      description: 'Administration portal for The Reset.',
      canonicalUrl: 'https://thereset.co.ke/admin',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
      noindex: true,
    };
  }

  if (cleanPath.startsWith('/companion')) {
    return {
      title: 'My Reset | Personal Workspace',
      description: 'Private personal workspace, daily micro-actions, and accountability circles.',
      canonicalUrl: 'https://thereset.co.ke/companion',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
      noindex: true,
    };
  }

  // 2. Individual Article Route (/insights/:slug)
  if (cleanPath.startsWith('/insights/')) {
    const slug = cleanPath.replace('/insights/', '');
    const article = INSIGHTS_ARTICLES.find((a) => a.slug === slug);
    if (article) {
      return {
        title: article.metaTitle,
        description: article.metaDescription,
        canonicalUrl: `https://thereset.co.ke/insights/${article.slug}`,
        ogType: 'article',
        ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
        noindex: false,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.metaDescription,
          datePublished: `${article.publishedDate}T08:00:00+03:00`,
          dateModified: `${article.updatedDate}T08:00:00+03:00`,
          mainEntityOfPage: `https://thereset.co.ke/insights/${article.slug}`,
          author: {
            '@type': 'Organization',
            name: article.author.name,
            url: 'https://thereset.co.ke',
          },
          publisher: {
            '@type': 'Organization',
            name: 'The Reset',
            url: 'https://thereset.co.ke',
            logo: {
              '@type': 'ImageObject',
              url: 'https://thereset.co.ke/the-reset-symbol.png',
            },
          },
        },
        semanticContentSnippet: `
          <h1>${article.title}</h1>
          <p><strong>Published:</strong> ${article.publishedDate} | <strong>Author:</strong> ${article.author.name}</p>
          <p>${article.summary}</p>
          <h2>Key Takeaways</h2>
          <ul>${article.keyTakeaways.map((k) => `<li>${k}</li>`).join('')}</ul>
        `,
      };
    }
  }

  // 3. Programme Route (/programme)
  if (cleanPath === '/programme') {
    return {
      title: 'The 30-Day Guided Programme & 90-Day Continuity Plan | The Reset',
      description:
        'Explore The Reset guided 30-day experience starting 15 November 2026. Follow the 4 stages: Reflect, Rebuild, Restore, and Realign with daily 15-minute practices and a 90-day continuity framework.',
      canonicalUrl: 'https://thereset.co.ke/programme',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: 'The Reset 30-Day Guided Programme',
        description:
          'A structured 30-day year-end reflection and life realignment journey with 90-day continuity planning.',
        provider: {
          '@type': 'Organization',
          name: 'The Reset',
          sameAs: 'https://thereset.co.ke',
        },
        offers: {
          '@type': 'Offer',
          price: '1000',
          priceCurrency: 'KES',
          availability: 'https://schema.org/InStock',
        },
      },
      semanticContentSnippet: `
        <h1>The Reset 30-Day Guided Programme & 90-Day Continuity Plan</h1>
        <p>The Reset Guided Programme is an intensive 30-day virtual experience starting 15 November 2026 designed to help participants reflect on their year, eliminate friction, and enter 2027 with absolute clarity.</p>
        <h2>Curriculum Stages:</h2>
        <ol>
          <li>Stage 1: REFLECT (Days 1–7) — Honest assessment and data collection without shame.</li>
          <li>Stage 2: REBUILD (Days 8–15) — Keystone morning habits and low-friction routines.</li>
          <li>Stage 3: RESTORE (Days 16–22) — Financial buffer setup and restorative physical rhythms.</li>
          <li>Stage 4: REALIGN (Days 23–30) — 90-day continuity blueprint with quarterly milestones.</li>
        </ol>
      `,
    };
  }

  // 4. Community Route (/community)
  if (cleanPath === '/community') {
    return {
      title: 'Community & Accountability Circles | The Reset',
      description:
        'Discover interest-based circles, monthly alignment gatherings, and peer accountability partnerships designed to sustain personal growth, habit change, and authentic dialogue.',
      canonicalUrl: 'https://thereset.co.ke/community',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Reset Community & Accountability Circles</h1>
        <p>A safe, psychological-first community built around small accountability circles of 4 to 8 peers, monthly cohort gatherings, and shared discussions in The Commons.</p>
      `,
    };
  }

  // 5. Insights Route (/insights)
  if (cleanPath === '/insights') {
    return {
      title: 'Insights & Practical Guides | The Reset',
      description:
        'Explore evidence-based guides on year-end reflection, realistic personal goal setting, sustainable daily habits, financial well-being, and 90-day continuity planning.',
      canonicalUrl: 'https://thereset.co.ke/insights',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
      noindex: false,
      semanticContentSnippet: `
        <h1>The Reset Insights & Educational Guides</h1>
        <p>A browsable library of actionable personal growth guides covering reflection, goal setting, habits, financial buffers, and restorative physical health.</p>
      `,
    };
  }

  // 6. FAQ Route (/faq)
  if (cleanPath === '/faq') {
    return {
      title: 'Frequently Asked Questions | The Reset',
      description:
        'Find factual answers to common questions about The Reset programme, cohort dates, registration fees, M-Pesa payment, accountability circles, and data privacy.',
      canonicalUrl: 'https://thereset.co.ke/faq',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
      noindex: false,
      semanticContentSnippet: `
        <h1>Frequently Asked Questions About The Reset</h1>
        <h2>When does the programme start?</h2>
        <p>15 November 2026, running for 30 consecutive days.</p>
        <h2>How much does it cost?</h2>
        <p>KSh 1,000 via M-Pesa Paybill 542542, Account 02407742106150.</p>
        <h2>Is personal data kept private?</h2>
        <p>Yes, all reflections, journal entries, and financial numbers are completely private.</p>
      `,
    };
  }

  // Default: Homepage (/)
  return {
    title: 'The Reset | A space for Becoming — Your growth, in motion',
    description:
      'A personal growth community that brings individuals together through meaningful experiences, practical learning, and intentional action across GROW, DISCOVER, CONNECT, and MOVE.',
    canonicalUrl: 'https://thereset.co.ke/',
    ogType: 'website',
    ogImage: 'https://thereset.co.ke/the-reset-og-share.png',
    noindex: false,
    semanticContentSnippet: `
      <h1>The Reset | A space for Becoming</h1>
      <p>A personal growth community bringing individuals together through meaningful experiences, practical learning, and intentional action across GROW, DISCOVER, CONNECT, and MOVE.</p>
      <p>"Your growth, in motion."</p>
    `,
  };
}

export function injectSeoMetadata(html: string, reqPath: string): { html: string; noindex: boolean } {
  const seo = getRouteSeo(reqPath);

  let processed = html;

  // Replace Title
  processed = processed.replace(/<title>.*?<\/title>/i, `<title>${seo.title}</title>`);

  // Replace Meta Description
  processed = processed.replace(
    /<meta name="description" content=".*?" \/>/i,
    `<meta name="description" content="${seo.description.replace(/"/g, '&quot;')}" />`
  );

  // Replace Canonical Link
  processed = processed.replace(
    /<link rel="canonical" href=".*?" \/>/i,
    `<link rel="canonical" href="${seo.canonicalUrl}" />`
  );

  // Replace OpenGraph Title & Description & URL & Type
  processed = processed.replace(
    /<meta property="og:title" content=".*?" \/>/i,
    `<meta property="og:title" content="${seo.title.replace(/"/g, '&quot;')}" />`
  );
  processed = processed.replace(
    /<meta property="og:description" content=".*?" \/>/i,
    `<meta property="og:description" content="${seo.description.replace(/"/g, '&quot;')}" />`
  );
  processed = processed.replace(
    /<meta property="og:url" content=".*?" \/>/i,
    `<meta property="og:url" content="${seo.canonicalUrl}" />`
  );
  processed = processed.replace(
    /<meta property="og:type" content=".*?" \/>/i,
    `<meta property="og:type" content="${seo.ogType}" />`
  );

  // Replace Twitter Title & Description
  processed = processed.replace(
    /<meta name="twitter:title" content=".*?" \/>/i,
    `<meta name="twitter:title" content="${seo.title.replace(/"/g, '&quot;')}" />`
  );
  processed = processed.replace(
    /<meta name="twitter:description" content=".*?" \/>/i,
    `<meta name="twitter:description" content="${seo.description.replace(/"/g, '&quot;')}" />`
  );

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
