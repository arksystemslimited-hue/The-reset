import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Clock,
  Search,
  ArrowRight,
  Share2,
  Check,
} from 'lucide-react';
import { INSIGHTS_ARTICLES } from '../data/insightsData';
import { updatePageSeo } from '../utils/seo';
import { getArticleShareUrl } from './ArticleShareBar';

interface InsightsPageProps {
  onNavigateHome: () => void;
  onSelectArticle: (slug: string) => void;
  onNavigatePage: (path: string) => void;
}

export const InsightsPage: React.FC<InsightsPageProps> = ({
  onNavigateHome,
  onSelectArticle,
  onNavigatePage,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [articles, setArticles] = useState<any[]>(INSIGHTS_ARTICLES);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const handleShareCard = async (article: any) => {
    const shareUrl = getArticleShareUrl(article.slug);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: article.title,
          text: article.summary,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy link below
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedSlug(article.slug);
      setTimeout(() => setCopiedSlug((prev) => (prev === article.slug ? null : prev)), 2200);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    import('../services/articleService').then(({ getPublishedArticles }) => {
      getPublishedArticles().then((list) => {
        if (list && list.length > 0) {
          setArticles(list);
        }
      }).catch(() => {});
    });
  }, []);

  useEffect(() => {
    updatePageSeo({
      title: 'The Commons — Insights, Essays & Practical Guides | The Reset',
      description:
        'Explore evidence-based guides on year-end reflection, realistic personal goal setting, sustainable daily habits, financial well-being, and 90-day continuity planning.',
      canonicalUrl: 'https://thereset.co.ke/insights',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'The Commons', url: 'https://thereset.co.ke/insights' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'The Reset The Commons & Practical Educational Guides',
        description:
          'A curated library of evidence-grounded articles on reflection, habits, financial well-being, and personal growth.',
        publisher: {
          '@type': 'Organization',
          name: 'The Reset',
          url: 'https://thereset.co.ke',
        },
      },
    });
  }, []);

  const categories = [
    'All',
    'Reflection',
    'Planning',
    'Habits',
    'Financial Well-Being',
    'Health & Vitality',
    'Community',
    'Leadership',
  ];

  const filteredArticles = articles.filter((article) => {
    const matchesCategory =
      selectedCategory === 'All' || article.category === selectedCategory;
    const titleStr = String(article.title || '').toLowerCase();
    const summaryStr = String(article.summary || '').toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q === '' ||
      titleStr.includes(q) ||
      summaryStr.includes(q) ||
      (Array.isArray(article.keywords) &&
        article.keywords.some((k: string) => String(k || '').toLowerCase().includes(q)));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <BookOpen className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>The Commons · Curated Library &amp; Essays</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
          Ideas, reflections &amp; practical guides.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
          Grounded, actionable frameworks on honest reflection, sustainable habit design, financial wellbeing, and intentional life planning.
        </p>

        {/* Search & Category Filter Controls */}
        <div className="mt-8 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7A756F] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic (e.g. habits, 90-day plan, financial buffer)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-[#E2D9C8] bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C96B4B]/20 focus:border-[#C96B4B] shadow-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-[#ECE5D8] max-w-fit border border-[#E2D9C8]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-[#542F3A] shadow-2xs font-bold'
                    : 'text-[#54504B] hover:text-[#542F3A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="flex items-center justify-between mb-6 border-b border-[#E2D9C8] pb-3 text-xs text-[#54504B]">
        <span className="font-bold uppercase tracking-wider">
          Showing {filteredArticles.length} {filteredArticles.length === 1 ? 'Article' : 'Articles'}
        </span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            type="button"
            className="text-[#C96B4B] hover:underline font-semibold cursor-pointer"
          >
            Clear search
          </button>
        )}
      </div>

      {filteredArticles.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E2D9C8]">
          <BookOpen className="w-8 h-8 text-[#A8A39C] mx-auto mb-3" />
          <h3 className="font-bold text-base text-[#542F3A]">No matching articles found</h3>
          <p className="text-xs text-[#54504B] mt-1">
            Try adjusting your search terms or selecting another category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((article) => (
            <article
              key={article.slug}
              className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs hover:shadow-sm hover:border-[#C96B4B]/40 transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Unboxed Metadata per §1.A */}
                <div className="flex items-center gap-2 text-xs text-[#54504B] mb-3">
                  <span className="font-bold text-[#C96B4B]">{article.category}</span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="flex items-center gap-1 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-[#54504B]" />
                    <span>{article.readingTimeMinutes} min read</span>
                  </span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="text-[11px]">
                    {new Date(article.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-[#542F3A] leading-snug mb-2 group-hover:text-[#C96B4B] transition-colors">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.slug)}
                    className="text-left cursor-pointer"
                  >
                    {article.title}
                  </button>
                </h2>

                <p className="text-xs sm:text-sm text-[#54504B] line-clamp-3 leading-relaxed mb-4">
                  {article.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2D9C8]/60 flex items-center justify-between gap-3 text-xs">
                <span className="text-[#54504B] truncate">
                  By <strong className="text-[#292725]">{article.author?.name || 'The Reset Team'}</strong>
                </span>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleShareCard(article)}
                    title="Share article link with live page snapshot"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    {copiedSlug === article.slug ? (
                      <>
                        <Check className="w-3 h-3 text-[#C96B4B]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3 h-3 text-[#C96B4B]" />
                        <span>Share</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.slug)}
                    className="inline-flex items-center gap-1.5 font-bold text-[#542F3A] group-hover:text-[#C96B4B] transition-colors cursor-pointer"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
