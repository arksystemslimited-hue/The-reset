import React from 'react';
import { MessageCircle } from 'lucide-react';

export const FloatingWhatsApp: React.FC = () => {
  const phoneNumber = '254722161957';
  const defaultMessage = encodeURIComponent(
    'Hi! I would like to ask a question about The Reset — Q4 Edition.'
  );
  const waUrl = `https://wa.me/${phoneNumber}?text=${defaultMessage}`;

  return (
    <aside aria-label="Support contact" className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40">
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with The Reset team on WhatsApp"
        className="group flex items-center gap-2.5 p-3 sm:px-4 sm:py-3 rounded-full bg-[#1B3629] text-white shadow-lg hover:shadow-xl border border-emerald-800/60 hover:bg-[#13241C] transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3629] focus-visible:ring-offset-2 min-h-[48px] min-w-[48px]"
      >
        <span className="relative flex items-center justify-center">
          <MessageCircle
            className="w-5 h-5 text-[#25D366] fill-[#25D366] transition-transform duration-200 group-hover:scale-110"
            aria-hidden="true"
          />
        </span>
        <span className="hidden sm:inline text-xs font-semibold tracking-wide pr-1 text-emerald-50 whitespace-nowrap">
          Questions? Chat on WhatsApp
        </span>
      </a>
    </aside>
  );
};
