import React from 'react';
import { ArrowUp, ArrowRight, MessageCircle, Mail, Compass } from 'lucide-react';

interface FooterProps {
  onReserveClick: () => void;
  onNavigatePage?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onReserveClick, onNavigatePage }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
    <footer className="bg-[#13241C] text-white pt-16 sm:pt-20 pb-12 px-4 sm:px-6 lg:px-8 border-t border-emerald-950">
      <div className="max-w-5xl mx-auto">
        {/* Bold Editorial Call to Action Container */}
        <div className="bg-[#193B2B] border border-emerald-800/60 rounded-3xl p-8 sm:p-12 text-center mb-16 shadow-xl relative overflow-hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A3E635] block mb-3">
            The Reset — Q4 Edition · Starts 15 November 2026
          </p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight text-balance">
            Before you plan your next year, understand the one you&apos;ve lived.
          </h2>
          <p className="text-emerald-100/90 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed font-normal">
            Review your year. Reset your direction. Reserve your spot today for KSh 1,000, inclusive of the full
            participant workbook and 90-day continuity framework.
          </p>

          <button
            onClick={onReserveClick}
            type="button"
            className="w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 bg-[#A3E635] hover:bg-[#b5f545] text-[#193B2B] font-bold text-xs sm:text-sm tracking-[0.14em] uppercase rounded-xl shadow-lg transition-all duration-200 inline-flex items-center justify-center gap-2.5 active:scale-[0.98] min-h-[48px] cursor-pointer"
          >
            <span>Reserve Your Spot (KSh 1,000)</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick summary and Internal Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-xs text-stone-300 border-b border-emerald-900/40 pb-12 mb-8">
          {/* Column 1: Core Navigation */}
          <div>
            <p className="text-[#A3E635] uppercase tracking-wider font-bold text-[11px] mb-3">
              Explore The Reset
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleNav('/', e)}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/programme"
                  onClick={(e) => handleNav('/programme', e)}
                  className="hover:text-white transition-colors"
                >
                  The 30-Day Programme
                </a>
              </li>
              <li>
                <a
                  href="/community"
                  onClick={(e) => handleNav('/community', e)}
                  className="hover:text-white transition-colors"
                >
                  Community &amp; Circles
                </a>
              </li>
              <li>
                <a
                  href="/insights"
                  onClick={(e) => handleNav('/insights', e)}
                  className="hover:text-white transition-colors"
                >
                  Insights &amp; Practical Guides
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handleNav('/faq', e)}
                  className="hover:text-white transition-colors"
                >
                  Frequently Asked Questions
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Key Methodology */}
          <div>
            <p className="text-[#A3E635] uppercase tracking-wider font-bold text-[11px] mb-3">
              The Four Stages
            </p>
            <ul className="space-y-2 text-stone-300">
              <li>Stage 1: REFLECT (Days 1–7)</li>
              <li>Stage 2: REBUILD (Days 8–15)</li>
              <li>Stage 3: RESTORE (Days 16–22)</li>
              <li>Stage 4: REALIGN (Days 23–30)</li>
              <li className="pt-1 text-[#A3E635] font-semibold">90-Day Continuity Cycle</li>
            </ul>
          </div>

          {/* Column 3: Logistics & Registration */}
          <div>
            <p className="text-[#A3E635] uppercase tracking-wider font-bold text-[11px] mb-3">
              Programme Details
            </p>
            <div className="space-y-1.5 text-stone-300 leading-relaxed">
              <p>Starts: <strong>15 November 2026</strong></p>
              <p>Format: Online / Virtual</p>
              <p>Fee: KSh 1,000 (Workbook incl.)</p>
              <p className="font-mono text-[11px] text-stone-400">Paybill: 542542 / Acc: 02407742106150</p>
            </div>
          </div>

          {/* Column 4: Private Workspace & Portals */}
          <div>
            <p className="text-[#A3E635] uppercase tracking-wider font-bold text-[11px] mb-3">
              Participant Access
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href="/companion"
                  onClick={(e) => handleNav('/companion', e)}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5 text-[#A3E635]" />
                  <span>My Reset Space</span>
                </a>
              </li>
              <li className="pt-2 text-stone-400 text-[11px] italic">
                &ldquo;Don&apos;t start over. Start wiser.&rdquo;
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Info and Scroll to Top */}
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
              <Mail className="w-4 h-4 text-[#A3E635]" aria-hidden="true" />
              <span>thereset.startwiser@gmail.com</span>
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

        <p className="text-center text-[11px] text-stone-500 mt-8">
          &copy; {new Date().getFullYear()} The Reset (https://thereset.co.ke). All rights reserved.
        </p>
      </div>
    </footer>
  );
};
