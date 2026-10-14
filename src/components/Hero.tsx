import React from 'react';
import { Calendar, Clock, BookOpen, ArrowRight, Play } from 'lucide-react';

interface HeroProps {
  onReserveClick: () => void;
  onWatchExplainerClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onReserveClick, onWatchExplainerClick }) => {
  return (
    <section className="pt-10 pb-16 sm:pt-16 sm:pb-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto text-center">
        {/* Tagline */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B3629]/5 border border-[#1B3629]/15 text-[#1B3629] text-xs sm:text-sm font-semibold tracking-wide uppercase mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1B3629]"></span>
          <span>Review your year. Reset your direction.</span>
        </div>

        {/* Headline */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#151817] leading-[1.15] mb-6 text-balance">
          Turn the year you&apos;ve lived into the vision you need.
        </h1>

        {/* Supporting text */}
        <p className="text-base sm:text-lg md:text-xl text-[#343A37] leading-relaxed max-w-2xl mx-auto mb-10 text-balance">
          Before you make another set of New Year&apos;s resolutions, take time to understand the year you&apos;ve lived. The Reset is a guided 30-day journey to reflect, learn, realign, and move into the new year with greater clarity and intention.
        </p>

        {/* Three key details prominently displayed */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-10 text-left">
          <div className="p-4 rounded-xl bg-white border border-stone-200/90 shadow-sm flex items-start space-x-3.5">
            <div className="p-2.5 rounded-lg bg-[#FAF8F5] text-[#1B3629] border border-stone-200 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-stone-500">Starts</p>
              <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">15 November 2026</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-stone-200/90 shadow-sm flex items-start space-x-3.5">
            <div className="p-2.5 rounded-lg bg-[#FAF8F5] text-[#1B3629] border border-stone-200 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-stone-500">Duration</p>
              <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">30 days</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-stone-200/90 shadow-sm flex items-start space-x-3.5">
            <div className="p-2.5 rounded-lg bg-[#FAF8F5] text-[#1B3629] border border-stone-200 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-stone-500">Investment</p>
              <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">
                KSh 1,000 <span className="text-xs font-normal text-stone-500 block sm:inline">(incl. workbook)</span>
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <button
            onClick={onReserveClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#1B3629] hover:bg-[#13241C] text-white font-semibold text-sm sm:text-base tracking-wider uppercase rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
          >
            <span>RESERVE MY SPOT</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          <button
            onClick={onWatchExplainerClick}
            className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-stone-100 text-[#151817] border border-stone-300 font-medium text-sm sm:text-base rounded-lg transition-all flex items-center justify-center gap-2 shadow-xs active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-stone-700 text-stone-700" />
            <span>Watch the Explainer</span>
          </button>
        </div>
      </div>
    </section>
  );
};
