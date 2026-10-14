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
    <footer className="bg-[#151817] text-white pt-16 pb-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Bold Bottom Call to Action Section */}
        <div className="bg-[#1B3629] border border-emerald-900/60 rounded-3xl p-8 sm:p-12 text-center mb-16 shadow-xl relative overflow-hidden">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-300 block mb-3">
            30-Day Virtual Experience Starts 15 November 2026
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight text-balance">
            Turn the year you&apos;ve lived into the vision you need.
          </h2>
          <p className="text-emerald-100/90 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
            Review your year. Reset your direction. Reserve your spot today for KSh 1,000, inclusive of the participant workbook.
          </p>

          <button
            onClick={onReserveClick}
            className="w-full sm:w-auto px-10 py-4 bg-white hover:bg-stone-100 text-[#151817] font-bold text-sm sm:text-base tracking-wider uppercase rounded-xl shadow-lg hover:shadow-xl transition-all inline-flex items-center justify-center gap-2.5 active:scale-[0.98]"
          >
            <span>RESERVE YOUR SPOT</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quick summary of the 6 answers */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs text-stone-400 border-b border-stone-800 pb-10 mb-8">
          <div>
            <p className="text-stone-200 font-semibold mb-1">What is it?</p>
            <p>A guided 30-day reflection &amp; realignment experience.</p>
          </div>
          <div>
            <p className="text-stone-200 font-semibold mb-1">Why does it matter?</p>
            <p>&ldquo;Don&apos;t start over. Start wiser.&rdquo;</p>
          </div>
          <div>
            <p className="text-stone-200 font-semibold mb-1">Who is it for?</p>
            <p>Anyone seeking personal &amp; leadership clarity for the new year.</p>
          </div>
          <div>
            <p className="text-stone-200 font-semibold mb-1">When does it happen?</p>
            <p>Starts 15 November 2026.</p>
          </div>
          <div>
            <p className="text-stone-200 font-semibold mb-1">How long does it last?</p>
            <p>30 days with daily prompts and check-ins.</p>
          </div>
          <div>
            <p className="text-stone-200 font-semibold mb-1">How much does it cost?</p>
            <p>KSh 1,000 (inclusive of workbook).</p>
          </div>
        </div>

        {/* Contact info and Scroll to top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5">
            <a
              href="https://wa.me/254722161957"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-white transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp: +254 722 161 957</span>
            </a>
            <a
              href="mailto:thereset.startwiser@gmail.com"
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>thereset.startwiser@gmail.com</span>
            </a>
          </div>

          <div>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-white transition-colors"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-stone-600 mt-8">
          &copy; {new Date().getFullYear()} The Reset. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
