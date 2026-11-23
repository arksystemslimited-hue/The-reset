import React, { useEffect } from 'react';
import {
  Clock,
  Calendar,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { InsightArticle, INSIGHTS_ARTICLES } from '../data/insightsData';
import { updatePageSeo } from '../utils/seo';
import { ArticleShareBar, getArticleOgImageUrl, getArticleShareUrl } from './ArticleShareBar';

interface ArticleDetailPageProps {
  article: InsightArticle;
  onNavigateHome: () => void;
  onNavigateInsights: () => void;
  onSelectArticle: (slug: string) => void;
  onNavigateRegister: () => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({
  article,
  onNavigateHome,
  onNavigateInsights,
  onSelectArticle,
  onNavigateRegister,
}) => {
  useEffect(() => {
    const shareUrl = getArticleShareUrl(article.slug);
    const ogImageUrl = getArticleOgImageUrl(article.slug);
    const publishedIso = article.publishedDate.includes('T')
      ? article.publishedDate
      : `${article.publishedDate}T08:00:00+03:00`;
    const modifiedIso = (article.updatedDate || article.publishedDate).includes('T')
      ? article.updatedDate
      : `${article.updatedDate || article.publishedDate}T08:00:00+03:00`;

    updatePageSeo({
      title: `${article.metaTitle || article.title} | The Commons`,
      description: article.metaDescription || article.summary,
      canonicalUrl: shareUrl,
      ogType: 'article',
      ogImage: ogImageUrl,
      ogImageType: 'image/png',
      ogImageAlt: `${article.title} — ${article.category} | The Reset`,
      articleMeta: {
        publishedTime: publishedIso,
        modifiedTime: modifiedIso,
        section: article.category,
        author: article.author?.name || 'The Reset Editorial Team',
      },
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'The Commons', url: 'https://thereset.co.ke/insights' },
        { name: article.title, url: `https://thereset.co.ke/insights/${article.slug}` },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.metaDescription || article.summary,
        image: [ogImageUrl],
        datePublished: publishedIso,
        dateModified: modifiedIso,
        articleSection: article.category,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://thereset.co.ke/insights/${article.slug}`,
        },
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
    });
  }, [article]);

  const relatedArticles = INSIGHTS_ARTICLES.filter((a) =>
    (article.relatedSlugs || []).includes(a.slug)
  );

  return (
    <article className="min-h-screen bg-[#F7F2EA] text-[#292725] pb-24">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-[#54504B] font-medium">
          <li>
            <button
              onClick={onNavigateHome}
              type="button"
              className="hover:text-[#542F3A] transition-colors cursor-pointer"
            >
              Home
            </button>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5 text-[#A8A39C]" />
          </li>
          <li>
            <button
              onClick={onNavigateInsights}
              type="button"
              className="hover:text-[#542F3A] transition-colors cursor-pointer"
            >
              The Commons
            </button>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5 text-[#A8A39C]" />
          </li>
          <li aria-current="page" className="text-[#542F3A] font-semibold truncate max-w-[200px] sm:max-w-md">
            {article.title}
          </li>
        </ol>
      </nav>

      {/* Back button */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <button
          onClick={onNavigateInsights}
          type="button"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#54504B] hover:text-[#542F3A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to The Commons</span>
        </button>
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#54504B] mb-4">
          <span className="font-bold text-[#C96B4B]">{article.category}</span>
          <span aria-hidden="true" className="text-[#D8B985]">·</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#54504B]" />
            <span>{article.readingTimeMinutes} min read</span>
          </span>
        </div>

        {/* Primary H1 */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#542F3A] leading-[1.15] mb-6 text-balance">
          {article.title}
        </h1>

        {/* Author & Timestamp Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#E2D9C8] text-xs text-[#54504B]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#542F3A] text-white flex items-center justify-center font-bold text-xs">
              TR
            </div>
            <div>
              <p className="font-bold text-[#292725]">{article.author.name}</p>
              <p className="text-[11px] text-[#54504B]">{article.author.role}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#54504B]">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#C96B4B]" />
              <span>Published: {new Date(article.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </span>
          </div>
        </div>

        <div className="pt-4">
          <ArticleShareBar article={article} variant="compact" />
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Key Takeaways Section */}
        {article.keyTakeaways && article.keyTakeaways.length > 0 && (
          <section aria-labelledby="takeaways-box" className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm">
            <h2 id="takeaways-box" className="text-xs uppercase font-bold tracking-wider text-[#C96B4B] mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C96B4B]" />
              <span>Key Takeaways &amp; Summary</span>
            </h2>
            <ul className="space-y-2.5">
              {article.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Content Sections */}
        <div className="space-y-8 text-[#292725] leading-relaxed font-normal">
          {(article.contentSections && article.contentSections.length > 0
            ? article.contentSections
            : String((article as any).markdownContent || article.summary || '')
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((block, bIdx) => ({
                  heading: bIdx === 0 ? '' : undefined,
                  paragraphs: [block],
                }))
          ).map((sec: any, idx: number) => (
            <section key={idx} className="space-y-4">
              {sec.heading && (
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#542F3A] tracking-tight">
                  {sec.heading}
                </h2>
              )}
              {sec.subheading && (
                <p className="text-sm font-semibold text-[#C96B4B]">{sec.subheading}</p>
              )}

              {(sec.paragraphs || []).map((p: string, pIdx: number) => (
                <p key={pIdx} className="text-base text-[#54504B] leading-relaxed">
                  {p}
                </p>
              ))}

              {sec.callout && (
                <blockquote className="my-6 p-6 rounded-2xl bg-white border border-[#E2D9C8] font-serif italic text-base sm:text-lg text-[#542F3A] leading-relaxed shadow-2xs">
                  &ldquo;{sec.callout}&rdquo;
                </blockquote>
              )}

              {sec.listItems && (
                <ul className="my-4 space-y-2 pl-2">
                  {sec.listItems.map((item: string, lIdx: number) => (
                    <li key={lIdx} className="text-sm text-[#54504B] leading-relaxed flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C96B4B] shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Rich Share & Link Preview Panel */}
        <ArticleShareBar article={article} variant="panel" />

        {/* Bottom CTA Card */}
        <div className="p-8 sm:p-10 rounded-3xl bg-[#542F3A] text-white text-center space-y-4 shadow-lg">
          <span className="text-xs uppercase tracking-widest text-[#E9BBA7] font-semibold block">
            Turn Insight Into Daily Practice
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Ready to integrate this into your life?
          </h3>
          <p className="text-[#E9BBA7]/90 text-sm max-w-xl mx-auto leading-relaxed">
            The Reset helps you turn reflective wisdom into sustainable daily habits, financial wellbeing, and an actionable 90-day plan.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onNavigateRegister}
              type="button"
              className="w-full sm:w-auto px-7 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer"
            >
              Join The Reset — It&apos;s Free
            </button>
            <button
              onClick={onNavigateInsights}
              type="button"
              className="w-full sm:w-auto px-5 py-3.5 bg-transparent hover:bg-white/10 text-white border border-[#E9BBA7]/40 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              Browse More Guides
            </button>
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="pt-10 border-t border-[#E2D9C8]">
            <h3 className="font-display text-xl font-bold text-[#542F3A] mb-6">
              Related Readings in The Commons
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedArticles.map((rel) => (
                <div
                  key={rel.slug}
                  onClick={() => onSelectArticle(rel.slug)}
                  className="p-5 rounded-2xl bg-white border border-[#E2D9C8] hover:border-[#C96B4B] cursor-pointer transition-all shadow-2xs hover:shadow-xs group"
                >
                  <span className="text-[11px] font-bold text-[#C96B4B] block mb-1">
                    {rel.category}
                  </span>
                  <h4 className="font-display font-bold text-base text-[#542F3A] group-hover:text-[#C96B4B] transition-colors leading-snug mb-2">
                    {rel.title}
                  </h4>
                  <p className="text-xs text-[#54504B] line-clamp-2">
                    {rel.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </article>
  );
};
