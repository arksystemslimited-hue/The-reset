import React from 'react';
import { Calendar, Clock, BookOpen, ArrowRight, Compass, Users, Sparkles, ShieldCheck } from 'lucide-react';
import heroAfricanDiscussion from '../assets/images/hero_african_discussion_1792672856823.jpg';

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
  return (
    <section className="pt-10 sm:pt-16 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center">
        {/* Eyebrow label */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFCCB] border border-[#A3E635]/60 mb-5">
          <span className="w-2 h-2 rounded-full bg-[#193B2B] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#193B2B]">
            A Guided 30-Day Reset &amp; 90-Day Continuity Platform
          </span>
        </div>

        {/* Main headline */}
        <h1 className="font-display text-[34px] sm:text-[46px] md:text-5xl lg:text-6xl font-bold tracking-tight text-[#151817] leading-[1.12] max-w-4xl mx-auto mb-5 sm:mb-6 text-balance">
          Make room for your next chapter.
        </h1>

        {/* Supporting text */}
        <p className="text-base sm:text-lg md:text-xl text-[#363E3B] leading-relaxed max-w-2xl mx-auto mb-8 sm:mb-10 text-balance font-normal">
          Build better habits, find people who share your aspirations, and turn meaningful goals into consistent action.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-14">
          <button
            onClick={onNavigateCompanion || onReserveClick}
            type="button"
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-[#193B2B] hover:bg-[#13241C] text-white font-semibold text-xs sm:text-sm tracking-[0.14em] uppercase rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2.5 group active:scale-[0.98] cursor-pointer min-h-[48px]"
          >
            <span>Start Your Free Reset</span>
            <ArrowRight className="w-4 h-4 text-[#A3E635] transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => {
              if (onNavigatePage) onNavigatePage('/community');
              else if (onNavigateCompanion) onNavigateCompanion();
            }}
            type="button"
            className="w-full sm:w-auto px-7 py-3.5 sm:py-4 bg-white hover:bg-stone-50 text-[#151817] border border-stone-300 font-semibold text-xs sm:text-sm tracking-[0.10em] uppercase rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-2xs hover:border-stone-400 active:scale-[0.98] min-h-[48px] cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#193B2B]" />
            <span>Explore the Community</span>
          </button>

          <button
            onClick={() => {
              if (onNavigatePage) onNavigatePage('/programme');
              else onDiscoverClick();
            }}
            type="button"
            className="w-full sm:w-auto px-5 py-3.5 sm:py-4 text-stone-600 hover:text-stone-900 font-medium text-xs sm:text-sm tracking-[0.06em] uppercase rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>How It Works</span>
          </button>
        </div>

        {/* Authentic Photographic Visual Hero Asset */}
        <div className="relative mx-auto max-w-4xl rounded-3xl overflow-hidden border border-stone-200/90 shadow-xl mb-12 sm:mb-16 group">
          <img
            src={heroAfricanDiscussion}
            alt="Contemporary African leaders, founders and professionals engaged in thoughtful cohort discussion"
            className="w-full h-auto object-cover max-h-[480px] filter saturate-[1.03] transition-transform duration-700 group-hover:scale-[1.01]"
            loading="eager"
          />
          {/* Subtle gradient overlay at bottom for legible badge */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />

          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-white">
            <div className="text-left">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#A3E635] block">
                The Reset Community &amp; Cohorts
              </span>
              <p className="font-serif text-sm sm:text-lg font-bold drop-shadow-xs">
                Thoughtful dialogue, shared accountability &amp; holistic realignment.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-xs">
              <Users className="w-3.5 h-3.5 text-[#A3E635]" />
              <span className="font-medium text-white/95">Next Cohort: 15 Nov 2026</span>
            </div>
          </div>
        </div>

        {/* Three key details prominently displayed */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 mb-8 text-left max-w-4xl mx-auto">
          {/* Card 1 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs flex items-start gap-3.5 transition-all duration-200 hover:border-stone-300">
            <div className="p-2.5 rounded-xl bg-[#FAF9F6] text-[#193B2B] border border-stone-200/80 shrink-0">
              <Calendar className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-stone-500">
                Cohorts
              </p>
              <p className="text-sm sm:text-base font-bold text-[#151817] mt-0.5 tracking-tight">
                15 November 2026
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">Interactive start date</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs flex items-start gap-3.5 transition-all duration-200 hover:border-stone-300">
            <div className="p-2.5 rounded-xl bg-[#FAF9F6] text-[#193B2B] border border-stone-200/80 shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-stone-500">
                Format
              </p>
              <p className="text-sm sm:text-base font-bold text-[#151817] mt-0.5 tracking-tight">
                30 Days + 90 Days
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">Daily steps &amp; continuity</p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs flex items-start gap-3.5 transition-all duration-200 hover:border-stone-300">
            <div className="p-2.5 rounded-xl bg-[#FAF9F6] text-[#193B2B] border border-stone-200/80 shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-stone-500">
                Access
              </p>
              <p className="text-sm sm:text-base font-bold text-[#151817] mt-0.5 tracking-tight">
                Free &amp; Cohort Tiers
              </p>
              <p className="text-[11px] text-[#193B2B] font-semibold mt-0.5">Open community discovery</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
