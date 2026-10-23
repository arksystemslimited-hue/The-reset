import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Clock,
  Calendar,
  Search,
  ArrowRight,
  Filter,
  Sparkles,
  ChevronRight,
  Tag,
} from 'lucide-react';
import { INSIGHTS_ARTICLES, InsightArticle } from '../data/insightsData';
import { updatePageSeo } from '../utils/seo';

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

  useEffect(() => {
    // Dynamic fetch from articleService with seed fallback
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
      title: 'Insights & Practical Guides | The Reset',
      description:
        'Explore evidence-based guides on year-end reflection, realistic personal goal setting, sustainable daily habits, financial well-being, and 90-day continuity planning.',
      canonicalUrl: 'https://thereset.co.ke/insights',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Insights', url: 'https://thereset.co.ke/insights' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'The Reset Insights & Practical Educational Guides',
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
    const matchesSearch =
      searchQuery.trim() === '' ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (article.keywords && article.keywords.some((k: string) => k.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#151817]">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <ol className="flex items-center gap-2 text-xs text-stone-500 font-medium">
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
          <li aria-current="page" className="text-stone-900 font-semibold">
            Insights
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFCCB] border border-[#A3E635]/60 mb-5">
          <span className="w-2 h-2 rounded-full bg-[#193B2B] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#193B2B]">
            Educational Library · Practical Frameworks
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#151817] leading-[1.15] max-w-4xl mx-auto mb-4 text-balance">
          The Reset Insights &amp; Educational Guides
        </h1>

        <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto font-normal leading-relaxed">
          Grounded, actionable frameworks on honest reflection, sustainable habit design, financial clarity, and
          intentional 90-day life planning.
        </p>

        {/* Search & Filter Bar */}
        <div className="mt-8 max-w-2xl mx-auto space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic (e.g. habits, 90-day plan, financial buffer)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-stone-200 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#193B2B] shadow-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#193B2B] text-white shadow-2xs font-semibold'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Articles Grid */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-between mb-6 border-b border-stone-200 pb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Showing {filteredArticles.length} {filteredArticles.length === 1 ? 'Article' : 'Articles'}
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              type="button"
              className="text-xs text-[#193B2B] hover:underline font-medium cursor-pointer"
            >
              Clear search
            </button>
          )}
        </div>

        {filteredArticles.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-stone-200">
            <BookOpen className="w-8 h-8 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-base text-stone-900">No matching articles found</h3>
            <p className="text-xs text-stone-500 mt-1">
              Try adjusting your search terms or selecting another category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article) => (
              <article
                key={article.slug}
                className="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-sm hover:border-[#193B2B]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500 mb-3">
                    <span className="font-semibold text-[#193B2B]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1 text-[11px]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{article.readingTimeMinutes} min read</span>
                    </span>
                  </div>

                  <h2 className="font-display text-lg sm:text-xl font-bold text-stone-900 leading-snug mb-2 hover:text-[#193B2B] transition-colors">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article.slug)}
                      className="text-left cursor-pointer"
                    >
                      {article.title}
                    </button>
                  </h2>

                  <p className="text-xs sm:text-sm text-stone-600 line-clamp-3 leading-relaxed mb-4">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-stone-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(article.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.slug)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#193B2B] hover:underline cursor-pointer"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
