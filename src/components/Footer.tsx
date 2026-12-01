import React from 'react';
import { EDENFLOW_URL } from '../utils/edenflow';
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
        {/* Brand Editorial Callout */}
        <div className="bg-[#3E212A] border border-[#E9BBA7]/20 rounded-3xl p-8 sm:p-12 text-center mb-16 shadow-xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9BBA7] block mb-3">
            A Space for Becoming.
          </span>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F7F2EA] mb-4 leading-tight text-balance">
            Your growth, in motion.
          </h2>
          <p className="text-[#E9BBA7]/90 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed font-normal">
            An ongoing personal growth community combining guided experiences, practical learning, community engagement, and accountability across GROW, DISCOVER, CONNECT, and MOVE.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={onReserveClick}
              type="button"
              className="w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-lg transition-all duration-200 inline-flex items-center justify-center gap-2 active:scale-[0.98] min-h-[48px] cursor-pointer"
            >
              <span>Join The Reset — It&apos;s Free</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href={EDENFLOW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 sm:py-4 bg-transparent hover:bg-white/5 text-[#F7F2EA] border border-[#E9BBA7]/40 font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all duration-200 inline-flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Compass className="w-4 h-4 text-[#E9BBA7]" aria-hidden="true" />
              <span>Open EdenFlow</span>
            </a>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-xs text-[#E9BBA7]/85 border-b border-[#3E212A] pb-12 mb-8">
          {/* Column 1: Core Pages */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              Explore The Reset
            </p>
            <ul className="space-y-2.5">
              <li>
                <a href="/" onClick={(e) => handleNav('/', e)} className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => handleNav('/about', e)} className="hover:text-white transition-colors">
                  About The Reset
                </a>
              </li>
              <li>
                <a href="/membership" onClick={(e) => handleNav('/membership', e)} className="hover:text-white transition-colors">
                  Annual Membership
                </a>
              </li>
              <li>
                <a href="/programmes" onClick={(e) => handleNav('/programmes', e)} className="hover:text-white transition-colors">
                  Programmes &amp; 30-Day Reset
                </a>
              </li>
              <li>
                <a href="/conversations" onClick={(e) => handleNav('/conversations', e)} className="hover:text-white transition-colors">
                  Conversations (Identity Series)
                </a>
              </li>
              <li>
                <a href="/institutional" onClick={(e) => handleNav('/institutional', e)} className="hover:text-white transition-colors">
                  Institutional Services
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: The Four Pillars */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              Four Community Pillars
            </p>
            <ul className="space-y-2 text-[#F7F2EA]/85">
              <li>
                <strong className="text-white">GROW</strong> · Personal, professional &amp; practical
              </li>
              <li>
                <strong className="text-white">DISCOVER</strong> · Identity, purpose &amp; perspectives
              </li>
              <li>
                <strong className="text-white">CONNECT</strong> · Relationships &amp; dialogue
              </li>
              <li>
                <strong className="text-white">MOVE</strong> · Reflection into intentional action
              </li>
              <li className="pt-2">
                <a href="/discover" onClick={(e) => handleNav('/discover', e)} className="text-[#D8B985] hover:text-white transition-colors">
                  Discover Pillars · Community &amp; Commons &rarr;
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Access & Membership */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              Access &amp; Membership
            </p>
            <div className="space-y-1.5 text-[#F7F2EA]/85 leading-relaxed">
              <p className="font-semibold text-white">Free Community Access (Join Free)</p>
              <p>Optional Annual Membership: KES 1,000 / year</p>
              <p>Includes 1 annual 30-Day Reset seat</p>
              <p>Selected member workshops &amp; circles</p>
              <p className="pt-1">
                <a href="/faq" onClick={(e) => handleNav('/faq', e)} className="text-[#D8B985] hover:text-white transition-colors">
                  View FAQs &rarr;
                </a>
              </p>
            </div>
          </div>

          {/* Column 4: Get in Touch */}
          <div>
            <p className="text-[#E9BBA7] uppercase tracking-wider font-bold text-xs mb-3 font-display">
              Connect &amp; Support
            </p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 text-white font-medium"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#E9BBA7]" aria-hidden="true" />
                  <span>Join WhatsApp Channel</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/254708649608"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#E9BBA7]" aria-hidden="true" />
                  <span>Direct WhatsApp: +254 708 649 608</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:thereset.startwiser@gmail.com"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-[#E9BBA7]" aria-hidden="true" />
                  <span>thereset.startwiser@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleNav('/contact', e)}
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 pt-1 text-[#D8B985]"
                >
                  <span>Institutional &amp; General Inquiries &rarr;</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9BBA7]/75">
          <p>
            &copy; {new Date().getFullYear()} The Reset. A Space for Becoming. Your growth, in motion.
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
