import React from 'react';
import { Calendar, Clock, BookOpen, ArrowRight, Compass } from 'lucide-react';

interface HeroProps {
  onReserveClick: () => void;
  onDiscoverClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onReserveClick, onDiscoverClick }) => {
  return (
    <section className="pt-12 sm:pt-20 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        {/* Eyebrow and edition label */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 mb-3.5 sm:mb-4 text-center">
          <span className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-[#1B3629]">
            A Guided 30-Day Year-End Reset
          </span>
          <span className="text-[10px] sm:text-xs font-medium tracking-[0.16em] uppercase text-stone-500 sm:before:content-['—'] sm:before:mr-2 sm:before:text-stone-300">
            Q4 Edition
          </span>
        </div>

        {/* Main headline */}
        <h1 className="font-serif text-[32px] sm:text-[40px] md:text-5xl lg:text-[52px] font-bold tracking-tight text-[#151817] leading-[1.15] max-w-3xl mx-auto mb-5 sm:mb-6 text-balance">
          Before you plan your next year, understand the one you&apos;ve lived.
        </h1>

        {/* Supporting text */}
        <p className="text-base sm:text-lg md:text-xl text-[#363E3B] leading-relaxed max-w-2xl mx-auto mb-10 sm:mb-12 text-balance font-normal">
          A month of honest reflection, practical learning, and intentional planning to help you turn this year&apos;s experiences into a clearer direction for the year ahead.
        </p>

        {/* Three key details prominently displayed */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 mb-10 sm:mb-12 text-left max-w-3xl mx-auto">
          {/* Card 1 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-xs flex items-start gap-3.5 transition-all duration-200 hover:border-stone-300">
            <div className="p-2.5 rounded-xl bg-[#FAF8F5] text-[#1B3629] border border-stone-200/80 shrink-0">
              <Calendar className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-stone-500">
                Starts
              </p>
              <p className="text-sm sm:text-base font-bold text-[#151817] mt-0.5 tracking-tight">
                15 November 2026
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">Prompt cohort start</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-xs flex items-start gap-3.5 transition-all duration-200 hover:border-stone-300">
            <div className="p-2.5 rounded-xl bg-[#FAF8F5] text-[#1B3629] border border-stone-200/80 shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-stone-500">
                Duration
              </p>
              <p className="text-sm sm:text-base font-bold text-[#151817] mt-0.5 tracking-tight">
                30 Days
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">Bite-sized daily rhythm</p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-xs flex items-start gap-3.5 transition-all duration-200 hover:border-stone-300">
            <div className="p-2.5 rounded-xl bg-[#FAF8F5] text-[#1B3629] border border-stone-200/80 shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-stone-500">
                Investment
              </p>
              <p className="text-sm sm:text-base font-bold text-[#151817] mt-0.5 tracking-tight">
                KSh 1,000
              </p>
              <p className="text-[11px] text-[#2F5D47] font-medium mt-0.5">Incl. participant workbook</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <button
            onClick={onReserveClick}
            type="button"
            className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-[#1B3629] hover:bg-[#13241C] text-white font-semibold text-xs sm:text-sm tracking-[0.14em] uppercase rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2.5 group active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#1B3629] focus-visible:ring-offset-2 min-h-[48px] cursor-pointer"
          >
            <span>Reserve Your Spot</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={onDiscoverClick}
            type="button"
            className="w-full sm:w-auto px-6 py-3.5 sm:py-4 bg-white hover:bg-stone-50 text-[#151817] border border-stone-300/90 font-medium text-xs sm:text-sm tracking-[0.08em] uppercase rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-2xs hover:border-stone-400 active:scale-[0.98] min-h-[48px] cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#1B3629]" />
            <span>Discover The Experience</span>
          </button>
        </div>
      </div>
    </section>
  );
};
