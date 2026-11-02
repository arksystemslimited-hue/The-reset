import React from 'react';
import { BookOpen, ArrowRight, Compass, FileText, Sparkles } from 'lucide-react';
import { INSIGHTS_ARTICLES } from '../data/insightsData';
import commonsPhoto from '../assets/images/commons_african_learning_space_1793616420580.jpg';

interface TheCommonsLandingSectionProps {
  onExploreClick: () => void;
  onNavigatePage?: (path: string) => void;
}

export const TheCommonsLandingSection: React.FC<TheCommonsLandingSectionProps> = ({
  onExploreClick,
  onNavigatePage,
}) => {
  const handleNav = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (onNavigatePage) {
      onNavigatePage(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const featuredArticles = INSIGHTS_ARTICLES.slice(0, 3);

  return (
    <section id="commons" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2D9C8]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
              <BookOpen className="w-3.5 h-3.5 text-[#C96B4B]" />
              <span>Editorial &amp; Curated Knowledge</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
              The Commons
            </h2>
            <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
              An open editorial space for reflections, essays, practical guides, curated reading digests, and operating templates to expand your thinking and daily practice.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/insights"
              onClick={(e) => handleNav('/insights', e)}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#542F3A] hover:text-[#C96B4B] uppercase tracking-wider transition-colors"
            >
              <span>View All Articles &amp; Guides</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* 2-Column Split: Visual Feature + Articles List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Left Column: Visual Asset and Cultural Essence */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md bg-[#F7F2EA] flex flex-col justify-between">
            <div className="aspect-4/3 w-full overflow-hidden relative group">
              <img
                src={commonsPhoto}
                alt="An African person reading a book thoughtfully on a sunlit garden verandah"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#E9BBA7] block mb-1">
                  DISCOVER · Curated Library
                </span>
                <p className="font-serif text-base font-bold drop-shadow-xs">
                  &ldquo;Knowledge that clarifies, grounds, and informs intentional living.&rdquo;
                </p>
              </div>
            </div>

            <div className="p-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C96B4B] block mb-1">
                Community Contributions
              </span>
              <h3 className="font-display text-xl font-bold text-[#542F3A] mb-2">
                Write &amp; Share in The Commons
              </h3>
              <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-4">
                The Reset members can draft and submit original essays on personal growth, health, financial wellbeing, and mindful progress for editorial review.
              </p>
              <a
                href="/insights"
                onClick={(e) => handleNav('/insights', e)}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#542F3A] hover:text-[#C96B4B] transition-colors"
              >
                <span>Read Editorial Guidelines</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Featured Published Articles */}
          <div className="lg:col-span-7 space-y-4">
            {featuredArticles.map((article) => (
              <article
                key={article.slug}
                className="p-6 rounded-3xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B]/50 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between group"
              >
                <div>
                  {/* Clean Unboxed Metadata per Section 1.A */}
                  <div className="flex items-center gap-2 text-xs text-[#54504B] mb-2.5">
                    <span className="font-semibold text-[#C96B4B]">{article.category}</span>
                    <span aria-hidden="true" className="text-[#D8B985]">·</span>
                    <span>{article.readingTimeMinutes} min read</span>
                    <span aria-hidden="true" className="text-[#D8B985]">·</span>
                    <span>Published {new Date(article.publishedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#542F3A] group-hover:text-[#C96B4B] transition-colors mb-2 leading-snug">
                    <a
                      href={`/insights/${article.slug}`}
                      onClick={(e) => handleNav(`/insights/${article.slug}`, e)}
                    >
                      {article.title}
                    </a>
                  </h3>

                  <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-4 line-clamp-2">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2D9C8]/60 flex items-center justify-between">
                  <div className="text-xs text-[#54504B]">
                    By <strong className="text-[#292725]">{article.author.name}</strong>
                  </div>

                  <a
                    href={`/insights/${article.slug}`}
                    onClick={(e) => handleNav(`/insights/${article.slug}`, e)}
                    className="text-xs font-bold text-[#542F3A] group-hover:text-[#C96B4B] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
