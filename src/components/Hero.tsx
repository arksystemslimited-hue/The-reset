import React from 'react';
import { ArrowRight } from 'lucide-react';
import heroImage from '../assets/images/hero_african_circle_gathering_1793616419589.jpg';

interface HeroProps {
  onReserveClick: () => void;
  onDiscoverClick: () => void;
  onNavigateCompanion?: () => void;
  onNavigatePage?: (path: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onReserveClick,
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
        {/* Signature & Brand Tagline */}
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C96B4B] mb-4 font-display">
          The Reset · Your growth, in motion.
        </p>

        <h1 className="font-display text-[40px] sm:text-[54px] md:text-6xl lg:text-[72px] font-extrabold tracking-tight text-[#542F3A] leading-[1.06] max-w-4xl mx-auto mb-6 text-balance">
          A Space for Becoming.
        </h1>

        {/* Core Organisational Narrative */}
        <p className="text-base sm:text-lg md:text-xl text-[#54504B] leading-relaxed max-w-3xl mx-auto mb-8 sm:mb-10 text-balance font-normal">
          The Reset is a personal growth and development community that creates opportunities for people to reflect, learn, develop, build meaningful connections and make intentional progress in their lives.
        </p>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-14">
          <button
            onClick={onReserveClick}
            type="button"
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 group active:scale-[0.98] cursor-pointer min-h-[48px]"
          >
            <span>Join The Reset — It&apos;s Free</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>

          <a
            href="/programmes"
            onClick={(e) => handleNav('/programmes', e)}
            className="w-full sm:w-auto px-7 py-3.5 sm:py-4 bg-white hover:bg-[#F7F2EA] text-[#542F3A] border border-[#E2D9C8] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-2xs hover:border-[#C96B4B]/40 active:scale-[0.98] min-h-[48px]"
          >
            <span>Explore Our Programmes</span>
            <ArrowRight className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
          </a>

          <a
            href="/institutional"
            onClick={(e) => handleNav('/institutional', e)}
            className="w-full sm:w-auto px-5 py-3.5 sm:py-4 text-[#542F3A] hover:text-[#C96B4B] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Institutional Services</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

          <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 text-white">
            <div className="text-left max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#E9BBA7] block mb-1">
                Personal Growth as an Ongoing Practice
              </span>
              <p className="font-serif text-base sm:text-xl font-medium text-white/95 drop-shadow-xs leading-snug">
                Guided development experiences, practical learning, community engagement, and steady accountability.
              </p>
            </div>

            <div className="bg-[#542F3A]/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-[#E9BBA7]/30 text-left sm:text-right shrink-0">
              <span className="text-[10px] uppercase tracking-wider text-[#E9BBA7] block font-semibold">
                Open Community · Free to Begin
              </span>
              <span className="text-xs font-bold text-white">
                GROW · DISCOVER · CONNECT · MOVE
              </span>
            </div>
          </div>
        </div>

        {/* Four Community Pillars Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-left max-w-5xl mx-auto">
          {[
            {
              title: 'GROW',
              desc: 'Develop personally, professionally and practically.',
              color: 'text-[#542F3A]',
              border: 'hover:border-[#542F3A]',
            },
            {
              title: 'DISCOVER',
              desc: 'Explore identity, purpose, interests and new perspectives.',
              color: 'text-[#C96B4B]',
              border: 'hover:border-[#C96B4B]',
            },
            {
              title: 'CONNECT',
              desc: 'Build meaningful relationships, conversations and community.',
              color: 'text-[#9A773F]',
              border: 'hover:border-[#D8B985]',
            },
            {
              title: 'MOVE',
              desc: 'Translate reflection and learning into intentional action.',
              color: 'text-[#542F3A]',
              border: 'hover:border-[#542F3A]',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className={`p-4 sm:p-5 rounded-2xl bg-white border border-[#E2D9C8] shadow-2xs transition-all duration-200 ${pillar.border}`}
            >
              <span className={`text-xs font-extrabold tracking-wider ${pillar.color} font-display block mb-1.5`}>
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
