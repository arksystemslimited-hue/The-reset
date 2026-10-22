import React from 'react';
import { ArrowUp, ArrowRight, MessageCircle, Mail } from 'lucide-react';

interface FooterProps {
  onReserveClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReserveClick }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#13241C] text-white pt-16 sm:pt-20 pb-12 px-4 sm:px-6 lg:px-8 border-t border-emerald-950">
      <div className="max-w-4xl mx-auto">
        {/* Bold Editorial Call to Action Container */}
        <div className="bg-[#1B3629] border border-emerald-800/50 rounded-3xl p-8 sm:p-12 text-center mb-16 shadow-xl relative overflow-hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFCA9B] block mb-3">
            The Reset — Q4 Edition · Starts 15 November 2026
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight text-balance">
            Before you plan your next year, understand the one you&apos;ve lived.
          </h2>
          <p className="text-emerald-100/85 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed font-normal">
            Review your year. Reset your direction. Reserve your spot today for KSh 1,000, inclusive of the participant workbook.
          </p>

          <button
            onClick={onReserveClick}
            type="button"
            className="w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 bg-white hover:bg-stone-100 text-[#151817] font-bold text-xs sm:text-sm tracking-[0.14em] uppercase rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center justify-center gap-2.5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 min-h-[48px] cursor-pointer"
          >
            <span>Reserve Your Spot</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick summary of the 6 core dimensions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 text-xs text-stone-300 border-b border-emerald-900/40 pb-12 mb-8">
          <div>
            <p className="text-[#DFCA9B] uppercase tracking-wider font-semibold text-[11px] mb-1.5">
              Programme
            </p>
            <p className="text-stone-300 leading-relaxed">
              The Reset — Q4 Edition (30-day guided virtual experience).
            </p>
          </div>
          <div>
            <p className="text-[#DFCA9B] uppercase tracking-wider font-semibold text-[11px] mb-1.5">
              Campaign Line
            </p>
            <p className="text-stone-300 leading-relaxed font-serif italic text-sm text-white">
              &ldquo;Don&apos;t start over. Start wiser.&rdquo;
            </p>
          </div>
          <div>
            <p className="text-[#DFCA9B] uppercase tracking-wider font-semibold text-[11px] mb-1.5">
              Four Pillars
            </p>
            <p className="text-stone-300 leading-relaxed">
              Reflect (Year Review) · Rebuild (Money) · Restore (Health) · Realign (Roadmap).
            </p>
          </div>
          <div>
            <p className="text-[#DFCA9B] uppercase tracking-wider font-semibold text-[11px] mb-1.5">
              Start Date
            </p>
            <p className="text-stone-300 leading-relaxed tabular-nums">
              Starts 15 November 2026.
            </p>
          </div>
          <div>
            <p className="text-[#DFCA9B] uppercase tracking-wider font-semibold text-[11px] mb-1.5">
              Duration &amp; Format
            </p>
            <p className="text-stone-300 leading-relaxed">
              30 days, 100% online &amp; virtual via prompts and workbook.
            </p>
          </div>
          <div>
            <p className="text-[#DFCA9B] uppercase tracking-wider font-semibold text-[11px] mb-1.5">
              Participation Fee
            </p>
            <p className="text-stone-300 leading-relaxed tabular-nums">
              KSh 1,000 (inclusive of participant workbook).
            </p>
          </div>
        </div>

        {/* Contact info and Scroll to top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6">
            <a
              href="https://wa.me/254722161957"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-stone-300 hover:text-white transition-colors min-h-[36px]"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
              <span>WhatsApp: +254 722 161 957</span>
            </a>
            <a
              href="mailto:thereset.startwiser@gmail.com"
              className="inline-flex items-center gap-2 text-stone-300 hover:text-white transition-colors min-h-[36px]"
            >
              <Mail className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <span>thereset.startwiser@gmail.com</span>
            </a>
            <a
              href="/companion"
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-white transition-colors min-h-[36px]"
            >
              <span>The Reset Companion</span>
            </a>
          </div>

          <div>
            <button
              onClick={scrollToTop}
              type="button"
              className="p-2.5 rounded-xl bg-stone-900/80 border border-emerald-900/60 text-stone-300 hover:text-white transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-stone-400 mt-8">
          &copy; {new Date().getFullYear()} The Reset — Q4 Edition. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
