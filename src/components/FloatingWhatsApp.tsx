import React, { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

export const FloatingWhatsApp: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const channelUrl = 'https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B';
  const chatUrl =
    'https://wa.me/254708649608?text=' +
    encodeURIComponent('Hi! I would like to ask a question about The Reset.');

  return (
    <aside aria-label="WhatsApp Community and Support" className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40">
      {menuOpen && (
        <div className="mb-3 w-72 sm:w-80 bg-white rounded-2xl border border-[#E2D9C8] shadow-2xl p-4 text-[#292725]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2D9C8] mb-3">
            <div className="flex items-center gap-2">
              <WhatsAppIcon className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
              <span className="font-display font-bold text-sm text-[#542F3A]">The Reset on WhatsApp</span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="text-[#54504B] hover:text-[#292725] p-1 rounded-lg hover:bg-[#F7F2EA] transition-colors cursor-pointer"
              aria-label="Close WhatsApp options"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <a
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="group block p-3 rounded-xl bg-[#F7F2EA] hover:bg-[#E9BBA7]/25 border border-[#E2D9C8] hover:border-[#C96B4B]/40 transition-all text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs text-[#542F3A] flex items-center gap-1.5">
                  <WhatsAppIcon className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
                  <span>Join Official Channel</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#54504B] group-hover:text-[#C96B4B] transition-colors" />
              </div>
              <p className="text-[11px] text-[#54504B] mt-1 leading-snug">
                Conversation invites, prompts &amp; community updates.
              </p>
            </a>

            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="group block p-3 rounded-xl bg-white hover:bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#542F3A]/30 transition-all text-left"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs text-[#292725] flex items-center gap-1.5">
                  <WhatsAppIcon className="w-4 h-4 text-[#542F3A]" aria-hidden="true" />
                  <span>Direct Question / Inquiry</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#54504B] group-hover:text-[#542F3A] transition-colors" />
              </div>
              <p className="text-[11px] text-[#54504B] mt-1 leading-snug">
                Message our team at +254 708 649 608.
              </p>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="The Reset WhatsApp Channel and support"
        aria-expanded={menuOpen}
        className="group flex items-center gap-2.5 p-3 sm:px-4 sm:py-3 rounded-full bg-[#542F3A] text-white shadow-xl hover:shadow-2xl border border-[#3E212A] hover:bg-[#3E212A] transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C96B4B] focus-visible:ring-offset-2 min-h-[48px] min-w-[48px] cursor-pointer"
      >
        <span className="relative flex items-center justify-center">
          <WhatsAppIcon
            className="w-5 h-5 text-[#E9BBA7] transition-transform duration-200 group-hover:scale-110"
            aria-hidden="true"
          />
        </span>
        <span className="hidden sm:inline text-xs font-semibold tracking-wide pr-1 text-[#F7F2EA] whitespace-nowrap">
          WhatsApp Channel &amp; Support
        </span>
      </button>
    </aside>
  );
};
