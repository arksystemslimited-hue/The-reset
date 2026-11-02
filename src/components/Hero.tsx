import React from 'react';
import { ArrowRight, Compass, Users, Sparkles, BookOpen, Layers } from 'lucide-react';
import heroImage from '../assets/images/hero_african_circle_gathering_1793616419589.jpg';

interface HeroProps {
  onReserveClick: () => void;
  onDiscoverClick: () => void;
  onNavigateCompanion?: () => void;
  onNavigatePage?: (path: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onReserveClick,
  onDiscoverClick,
  onNavigateCompanion,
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

  return (
    <section className="pt-10 sm:pt-16 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center">
        {/* Hero Headline (Clean without kicker wording above) */}
        <h1 className="font-display text-[40px] sm:text-[54px] md:text-6xl lg:text-[72px] font-extrabold tracking-tight text-[#542F3A] leading-[1.06] max-w-4xl mx-auto mb-6 text-balance">
          A space for Becoming
        </h1>

        {/* Narrative Subtitle */}
        <p className="text-base sm:text-lg md:text-xl text-[#54504B] leading-relaxed max-w-2xl mx-auto mb-8 sm:mb-10 text-balance font-normal">
          The Reset brings individuals together through meaningful experiences, practical learning and intentional action, helping you grow, connect and make meaningful progress in your life.
        </p>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-14">
          <button
            onClick={onReserveClick}
            type="button"
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 group active:scale-[0.98] cursor-pointer min-h-[48px]"
          >
            <span>Join The Reset</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <a
            href="/community"
            onClick={(e) => handleNav('/community', e)}
            className="w-full sm:w-auto px-7 py-3.5 sm:py-4 bg-white hover:bg-[#F7F2EA] text-[#542F3A] border border-[#E2D9C8] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-2xs hover:border-[#C96B4B]/40 active:scale-[0.98] min-h-[48px]"
          >
            <Users className="w-4 h-4 text-[#C96B4B]" />
            <span>Explore Communities</span>
          </a>

          <a
            href="/discover"
            onClick={(e) => handleNav('/discover', e)}
            className="w-full sm:w-auto px-6 py-3.5 sm:py-4 text-[#542F3A] hover:text-[#C96B4B] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <span>The Four Pillars</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Hero Photographic Visual Asset */}
        <div className="relative mx-auto max-w-5xl rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-xl mb-12 sm:mb-16 group">
          <img
            src={heroImage}
            alt="An intimate circle discussion of African adults in a natural outdoor garden setting during golden hour sunlight"
            className="w-full h-auto object-cover max-h-[520px] transition-transform duration-700 group-hover:scale-[1.01]"
            loading="eager"
            referrerPolicy="no-referrer"
          />
          {/* Measured gradient scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />

          <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 text-white">
            <div className="text-left max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#E9BBA7] block mb-1">
                A Community For Becoming
              </span>
              <p className="font-serif text-base sm:text-xl font-medium text-white/95 drop-shadow-xs leading-snug">
                &ldquo;Growth is ongoing. It is shaped by experiences, learning, relationships and decisions.&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-2 bg-[#542F3A]/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/20 text-xs shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#E9BBA7]" />
              <span className="font-medium text-white">Flagship 30-Day Reset: Nov 15</span>
            </div>
          </div>
        </div>

        {/* Four Interconnected Pillars Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-left max-w-5xl mx-auto">
          {[
            {
              title: 'GROW',
              desc: 'Personal development, health, financial well-being & daily habits',
              color: 'text-[#542F3A]',
              border: 'hover:border-[#542F3A]',
            },
            {
              title: 'DISCOVER',
              desc: 'Curated books, workshops, ideas, creative interests & learning',
              color: 'text-[#C96B4B]',
              border: 'hover:border-[#C96B4B]',
            },
            {
              title: 'CONNECT',
              desc: 'Communities, circles, shared experiences & genuine accountability',
              color: 'text-[#D8B985]',
              border: 'hover:border-[#D8B985]',
            },
            {
              title: 'MOVE',
              desc: 'Meaningful goals, practical 90-day roadmaps & consistent progress',
              color: 'text-[#542F3A]',
              border: 'hover:border-[#542F3A]',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className={`p-4 sm:p-5 rounded-2xl bg-white border border-[#E2D9C8] shadow-2xs transition-all duration-200 ${pillar.border}`}
            >
              <span className={`text-xs font-extrabold tracking-wider ${pillar.color} font-display block mb-1`}>
                {pillar.title}
              </span>
              <p className="text-xs text-[#54504B] leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
