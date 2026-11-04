import React from 'react';
import { ArrowUp, ArrowRight, Mail, Compass } from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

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
    <footer className="bg-[#542F3A] text-[#F7F2EA] pt-16 sm:pt-20 pb-12 px-4 sm:px-6 lg:px-8 border-t border-[#3E212A]">
      <div className="max-w-6xl mx-auto">
        {/* Bold Brand Editorial Callout Box */}
        <div className="bg-[#3E212A] border border-[#E9BBA7]/20 rounded-3xl p-8 sm:p-12 text-center mb-16 shadow-xl relative overflow-hidden">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9BBA7]/15 border border-[#E9BBA7]/30 text-xs font-semibold uppercase tracking-[0.16em] text-[#E9BBA7] mb-4">
            <span>A space for becoming</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F7F2EA] mb-4 leading-tight text-balance">
            Your growth, in motion.
          </h2>
          <p className="text-[#E9BBA7]/90 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed font-normal">
            Join a community that brings individuals together through meaningful experiences, practical learning and intentional action across Grow, Discover, Connect and Move.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={onReserveClick}
              type="button"
              className="w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-lg transition-all duration-200 inline-flex items-center justify-center gap-2 active:scale-[0.98] min-h-[48px] cursor-pointer"
            >
              <span>Join The Reset</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="/companion"
              onClick={(e) => handleNav('/companion', e)}
              className="w-full sm:w-auto px-6 py-3.5 sm:py-4 bg-transparent hover:bg-white/5 text-[#F7F2EA] border border-[#E9BBA7]/40 font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all duration-200 inline-flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Compass className="w-4 h-4 text-[#E9BBA7]" />
              <span>Explore Member Space</span>
            </a>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-xs text-[#E9BBA7]/80 border-b border-[#3E212A] pb-12 mb-8">
          {/* Column 1: Core Navigation */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              The Reset Community
            </p>
            <ul className="space-y-2.5">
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
                  href="/discover"
                  onClick={(e) => handleNav('/discover', e)}
                  className="hover:text-white transition-colors"
                >
                  Discover the Four Pillars
                </a>
              </li>
              <li>
                <a
                  href="/experiences"
                  onClick={(e) => handleNav('/experiences', e)}
                  className="hover:text-white transition-colors"
                >
                  Experiences &amp; Programmes
                </a>
              </li>
              <li>
                <a
                  href="/community"
                  onClick={(e) => handleNav('/community', e)}
                  className="hover:text-white transition-colors"
                >
                  Communities &amp; Circles
                </a>
              </li>
              <li>
                <a
                  href="/insights"
                  onClick={(e) => handleNav('/insights', e)}
                  className="hover:text-white transition-colors"
                >
                  The Commons (Library &amp; Guides)
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleNav('/about', e)}
                  className="hover:text-white transition-colors"
                >
                  About Our Philosophy
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: The Four Pillars */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              The Four Pillars
            </p>
            <ul className="space-y-2 text-[#F7F2EA]/85">
              <li>
                <strong className="text-white">GROW</strong> · Personal development &amp; life skills
              </li>
              <li>
                <strong className="text-white">DISCOVER</strong> · Books, workshops &amp; exploration
              </li>
              <li>
                <strong className="text-white">CONNECT</strong> · Circles, relationships &amp; accountability
              </li>
              <li>
                <strong className="text-white">MOVE</strong> · Practical plans &amp; consistent progress
              </li>
              <li className="pt-2 text-[#D8B985] font-serif italic text-xs">
                &ldquo;Growth is ongoing. A space for becoming.&rdquo;
              </li>
            </ul>
          </div>

          {/* Column 3: Flagship Experience */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              Flagship Experience
            </p>
            <div className="space-y-1.5 text-[#F7F2EA]/85 leading-relaxed">
              <p className="font-semibold text-white">The 30-Day Reset</p>
              <p>Starts: <strong>15 November 2026</strong></p>
              <p>Duration: 30 days + 90-day plan</p>
              <p>Fee: KES 1,000 (Workbook included)</p>
              <p className="text-[#E9BBA7] text-[11px] pt-1">
                Reflect · Rebuild · Restore · Realign
              </p>
            </div>
          </div>

          {/* Column 4: Contact & Support */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              Get in Touch
            </p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 text-white font-medium"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>Join our WhatsApp Channel</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/254708649608"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>Direct Chat: +254 708 649 608</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:thereset.startwiser@gmail.com"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-[#E9BBA7]" />
                  <span>thereset.startwiser@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="/companion"
                  onClick={(e) => handleNav('/companion', e)}
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 pt-1 text-[#D8B985]"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Member Space (My Reset)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9BBA7]/70">
          <p>
            &copy; {new Date().getFullYear()} The Reset. All rights reserved. A personal growth community.
          </p>

          <button
            onClick={scrollToTop}
            type="button"
            className="p-2.5 rounded-xl bg-[#3E212A] border border-[#E9BBA7]/20 text-[#E9BBA7] hover:text-white hover:border-[#E9BBA7]/40 transition-colors flex items-center justify-center cursor-pointer"
            aria-label="Back to top"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
