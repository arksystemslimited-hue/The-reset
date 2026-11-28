export interface PageSeoConfig {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  ogImageType?: string;
  articleMeta?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
  };
  breadcrumbs?: {
    name: string;
    url: string;
  }[];
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
  noindex?: boolean;
}

export function updatePageSeo(config: PageSeoConfig) {
  if (typeof document === 'undefined') return;

  // 1. Title
  document.title = config.title;

  // 2. Meta description
  let descTag = document.querySelector('meta[name="description"]');
  if (!descTag) {
    descTag = document.createElement('meta');
    descTag.setAttribute('name', 'description');
    document.head.appendChild(descTag);
  }
  descTag.setAttribute('content', config.description);

  // 3. Robots / Noindex
  let robotsTag = document.querySelector('meta[name="robots"]');
  if (config.noindex) {
    if (!robotsTag) {
      robotsTag = document.createElement('meta');
      robotsTag.setAttribute('name', 'robots');
      document.head.appendChild(robotsTag);
    }
    robotsTag.setAttribute('content', 'noindex, nofollow');
  } else if (robotsTag) {
    robotsTag.setAttribute('content', 'index, follow');
  }

  // 4. Canonical URL
  let canonicalTag = document.querySelector('link[rel="canonical"]');
  if (!canonicalTag) {
    canonicalTag = document.createElement('link');
    canonicalTag.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalTag);
  }
  canonicalTag.setAttribute('href', config.canonicalUrl);

  // 5. OpenGraph
  const setMetaProp = (prop: string, content: string) => {
    let el = document.querySelector(`meta[property="${prop}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', prop);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  const setMetaName = (name: string, content: string) => {
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMetaProp('og:title', config.title);
  setMetaProp('og:description', config.description);
  setMetaProp('og:url', config.canonicalUrl);
  setMetaProp('og:type', config.ogType || 'website');
  setMetaProp('og:site_name', 'The Reset');

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://thereset.co.ke';
  const currentPathname =
    typeof window !== 'undefined' && window.location?.pathname
      ? window.location.pathname.replace(/\/$/, '') || '/'
      : '/';
  const shareImg = config.ogImage || `${origin}/api/snapshot?path=${encodeURIComponent(currentPathname)}`;
  const shareImgType =
    config.ogImageType ||
    (shareImg.includes('/api/snapshot') || shareImg.includes('/api/og') || shareImg.endsWith('.png')
      ? 'image/png'
      : 'image/jpeg');
  const shareImgAlt =
    config.ogImageAlt || `${config.title} — Page Snapshot | The Reset`;

  setMetaProp('og:image', shareImg);
  setMetaProp('og:image:secure_url', shareImg);
  setMetaProp('og:image:type', shareImgType);
  setMetaProp('og:image:alt', shareImgAlt);

  // Article OpenGraph meta properties
  if (config.ogType === 'article' && config.articleMeta) {
    if (config.articleMeta.publishedTime) setMetaProp('article:published_time', config.articleMeta.publishedTime);
    if (config.articleMeta.modifiedTime) setMetaProp('article:modified_time', config.articleMeta.modifiedTime);
    if (config.articleMeta.section) setMetaProp('article:section', config.articleMeta.section);
    if (config.articleMeta.author) setMetaProp('article:author', config.articleMeta.author);
  }

  // Twitter cards
  setMetaName('twitter:title', config.title);
  setMetaName('twitter:description', config.description);
  setMetaName('twitter:image', shareImg);
  setMetaName('twitter:image:alt', shareImgAlt);
  setMetaName('twitter:card', 'summary_large_image');

  // 6. Dynamic JSON-LD structured data for page
  const existingDynamic = document.getElementById('dynamic-page-jsonld');
  if (existingDynamic) {
    existingDynamic.remove();
  }

  const scriptsToInject: Array<Record<string, any>> = [];

  // Breadcrumbs
  if (config.breadcrumbs && config.breadcrumbs.length > 0) {
    scriptsToInject.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: config.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    });
  }

  // Custom JSON-LD
  if (config.jsonLd) {
    if (Array.isArray(config.jsonLd)) {
      scriptsToInject.push(...config.jsonLd);
    } else {
      scriptsToInject.push(config.jsonLd);
    }
  }

  if (scriptsToInject.length > 0) {
    const script = document.createElement('script');
    script.id = 'dynamic-page-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(scriptsToInject.length === 1 ? scriptsToInject[0] : {
      '@context': 'https://schema.org',
      '@graph': scriptsToInject,
    });
    document.head.appendChild(script);
  }
}
