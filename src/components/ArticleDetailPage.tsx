import React, { useEffect } from 'react';
import {
  Clock,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Share2,
  CheckCircle2,
  Sparkles,
  BookOpen,
  ChevronRight,
  User,
} from 'lucide-react';
import { InsightArticle, INSIGHTS_ARTICLES } from '../data/insightsData';
import { updatePageSeo } from '../utils/seo';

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
    updatePageSeo({
      title: article.metaTitle,
      description: article.metaDescription,
      canonicalUrl: `https://thereset.co.ke/insights/${article.slug}`,
      ogType: 'article',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Insights', url: 'https://thereset.co.ke/insights' },
        { name: article.title, url: `https://thereset.co.ke/insights/${article.slug}` },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.metaDescription,
        datePublished: `${article.publishedDate}T08:00:00+03:00`,
        dateModified: `${article.updatedDate}T08:00:00+03:00`,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://thereset.co.ke/insights/${article.slug}`,
        },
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
        keywords: article.keywords.join(', '),
      },
    });
  }, [article]);

  const relatedArticles = INSIGHTS_ARTICLES.filter((a) =>
    (article.relatedSlugs || []).includes(a.slug)
  );

  return (
    <article className="min-h-screen bg-[#FAF9F6] text-[#151817] pb-24">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium">
          <li>
            <button
              onClick={onNavigateHome}
              type="button"
              className="hover:text-[#193B2B] transition-colors cursor-pointer"
            >
              Home
            </button>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          </li>
          <li>
            <button
              onClick={onNavigateInsights}
              type="button"
              className="hover:text-[#193B2B] transition-colors cursor-pointer"
            >
              Insights
            </button>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          </li>
          <li aria-current="page" className="text-stone-900 font-semibold truncate max-w-[200px] sm:max-w-md">
            {article.title}
          </li>
        </ol>
      </nav>

      {/* Back button */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <button
          onClick={onNavigateInsights}
          type="button"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-[#193B2B] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Insights</span>
        </button>
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-4">
          <span className="font-semibold text-[#193B2B]">{article.category}</span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{article.readingTimeMinutes} min read</span>
          </span>
        </div>

        {/* Primary H1 */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#151817] leading-[1.18] mb-6 text-balance">
          {article.title}
        </h1>

        {/* Author & Timestamp Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-stone-200/90 text-xs text-stone-600">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#193B2B] text-[#ECFCCB] flex items-center justify-center font-bold text-xs">
              TR
            </div>
            <div>
              <p className="font-bold text-stone-900">{article.author.name}</p>
              <p className="text-[11px] text-stone-500">{article.author.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-stone-500">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <span>Published: {new Date(article.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </span>
            <span className="hidden sm:inline">Updated: {new Date(article.updatedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Key Takeaways / Direct Answer AEO Box */}
        <section aria-labelledby="takeaways-box" className="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200 shadow-sm">
          <h2 id="takeaways-box" className="text-xs uppercase font-bold tracking-wider text-[#193B2B] mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A3E635]" />
            <span>Key Takeaways &amp; Direct Summary</span>
          </h2>
          <ul className="space-y-2.5">
            {article.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#193B2B] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Content Sections */}
        <div className="space-y-8 text-stone-800 leading-relaxed font-normal">
          {article.contentSections.map((sec, idx) => (
            <section key={idx} className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#151817] tracking-tight">
                {sec.heading}
              </h2>
              {sec.subheading && (
                <p className="text-sm font-semibold text-[#193B2B]">{sec.subheading}</p>
              )}

              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-base text-stone-700 leading-relaxed">
                  {p}
                </p>
              ))}

              {sec.callout && (
                <blockquote className="my-5 p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border-l-4 border-[#193B2B] italic text-sm sm:text-base text-[#151817] font-medium shadow-2xs">
                  &ldquo;{sec.callout}&rdquo;
                </blockquote>
              )}

              {sec.listItems && (
                <ul className="my-4 space-y-2 pl-2">
                  {sec.listItems.map((item, lIdx) => (
                    <li key={lIdx} className="text-sm text-stone-700 leading-relaxed flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#193B2B] shrink-0 mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Bottom CTA Card */}
        <div className="p-8 rounded-3xl bg-[#193B2B] text-white text-center space-y-4">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#A3E635] bg-[#244B36] px-3 py-1 rounded-full">
            Turn Insight Into Daily Practice
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold">
            Ready to experience The Reset guided journey?
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 max-w-lg mx-auto font-normal">
            Join the upcoming cohort starting 15 November 2026 for 30 structured days of reflection, habit design,
            and 90-day continuity planning.
          </p>
          <div className="pt-2">
            <button
              onClick={onNavigateRegister}
              type="button"
              className="px-8 py-3.5 bg-[#A3E635] hover:bg-[#b5f545] text-[#193B2B] font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              Reserve Your Spot for KSh 1,000
            </button>
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section aria-labelledby="related-heading" className="pt-6 border-t border-stone-200">
            <h2 id="related-heading" className="font-display text-xl sm:text-2xl font-bold text-[#151817] mb-6">
              Related Practical Guides
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedArticles.map((rel) => (
                <div
                  key={rel.slug}
                  className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs hover:border-[#193B2B]/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#193B2B] bg-[#ECFCCB] px-2 py-0.5 rounded-md">
                      {rel.category}
                    </span>
                    <h3 className="font-bold text-sm sm:text-base text-stone-900 mt-2 mb-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(rel.slug)}
                        className="text-left hover:text-[#193B2B] cursor-pointer"
                      >
                        {rel.title}
                      </button>
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-2">{rel.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(rel.slug)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#193B2B] hover:underline pt-3 mt-3 border-t border-stone-100 cursor-pointer"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </article>
  );
};
