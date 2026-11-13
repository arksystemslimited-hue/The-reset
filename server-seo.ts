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

export function getRouteSeo(reqPath: string, baseOrigin?: string): RouteSeoInfo {
  const cleanPath = reqPath.split('?')[0].replace(/\/$/, '') || '/';
  const origin = (baseOrigin || process.env.APP_URL || 'https://thereset.co.ke').replace(/\/$/, '');
  const shareImageUrl = `${origin}/the-reset-preview.jpg`;

  // 1. Private / noindex routes
  if (cleanPath.startsWith('/admin')) {
    return {
      title: 'Admin Portal | The Reset',
      description: 'Administration portal for The Reset.',
      canonicalUrl: `${origin}/admin`,
      ogType: 'website',
      ogImage: shareImageUrl,
      noindex: true,
    };
  }

  if (cleanPath.startsWith('/companion')) {
    return {
      title: 'MyReset | Digital Personal Development Environment | The Reset',
      description: 'Personal growth workspace, reflection, planning, and accountability.',
      canonicalUrl: `${origin}/companion`,
      ogType: 'website',
      ogImage: shareImageUrl,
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
        ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
              url: 'https://thereset.co.ke/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png',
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

  // 3. Annual Membership (/membership)
  if (cleanPath === '/membership') {
    return {
      title: 'Community Access & Annual Membership | The Reset',
      description:
        'Begin with Free Community Access—no payment required—and voluntarily upgrade to The Reset Annual Membership (KES 1,000/year) when ready for The 30-Day Reset and full member benefits.',
      canonicalUrl: 'https://thereset.co.ke/membership',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/programmes',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/conversations',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/institutional',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/contact',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/about',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/discover',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/community',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/insights',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
      canonicalUrl: 'https://thereset.co.ke/faq',
      ogType: 'website',
      ogImage: 'https://thereset.co.ke/the-reset-preview.jpg',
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
    ogImage: shareImageUrl,
    noindex: false,
    semanticContentSnippet: `
      <h1>The Reset | A Space for Becoming</h1>
      <p>Start with Free Community Access—no payment required. A personal growth and development community bringing individuals together through meaningful experiences, practical learning, and intentional action across GROW, DISCOVER, CONNECT, and MOVE.</p>
      <p>"Your growth, in motion."</p>
    `,
  };
}

export function injectSeoMetadata(
  html: string,
  reqPath: string,
  baseOrigin?: string
): { html: string; noindex: boolean } {
  const origin = (baseOrigin || process.env.APP_URL || 'https://thereset.co.ke').replace(/\/$/, '');
  const seo = getRouteSeo(reqPath, origin);
  const resolvedOgImage = seo.ogImage.replace('https://thereset.co.ke/the-reset-preview.jpg', `${origin}/the-reset-preview.jpg`);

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

  // Replace OpenGraph Title, Description, URL, Type & Image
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
  processed = processed.replace(
    /<meta property="og:image" content=".*?" \/>/i,
    `<meta property="og:image" content="${resolvedOgImage}" />`
  );
  processed = processed.replace(
    /<meta property="og:image:secure_url" content=".*?" \/>/i,
    `<meta property="og:image:secure_url" content="${resolvedOgImage}" />`
  );

  // Replace Twitter Title, Description & Image
  processed = processed.replace(
    /<meta name="twitter:title" content=".*?" \/>/i,
    `<meta name="twitter:title" content="${seo.title.replace(/"/g, '&quot;')}" />`
  );
  processed = processed.replace(
    /<meta name="twitter:description" content=".*?" \/>/i,
    `<meta name="twitter:description" content="${seo.description.replace(/"/g, '&quot;')}" />`
  );
  processed = processed.replace(
    /<meta name="twitter:image" content=".*?" \/>/i,
    `<meta name="twitter:image" content="${resolvedOgImage}" />`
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
