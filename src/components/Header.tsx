import React from 'react';

interface HeaderProps {
  onScrollToRegister: () => void;
  onNavigateCompanion?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onScrollToRegister, onNavigateCompanion }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/92 backdrop-blur-md border-b border-stone-200/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Brand Symbol & Wordmark */}
        <a
          href="/"
          className="group flex items-center gap-2.5 text-stone-900 hover:text-[#193B2B] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src="/the-reset-symbol.png"
            alt="The Reset brand symbol"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
          />
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#151817]">
              The Reset
            </span>
            <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] font-semibold text-[#193B2B] hidden sm:inline">
              · Q4 Edition
            </span>
          </div>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-xs font-semibold uppercase tracking-wider text-stone-600"
        >
          <a
            href="#about"
            className="hover:text-[#193B2B] transition-colors py-1 hover:border-b hover:border-[#193B2B] whitespace-nowrap"
          >
            About
          </a>
          <a
            href="#pillars"
            className="hover:text-[#193B2B] transition-colors py-1 hover:border-b hover:border-[#193B2B] whitespace-nowrap"
          >
            The Four Pillars
          </a>
          <a
            href="#takeaways"
            className="hover:text-[#193B2B] transition-colors py-1 hover:border-b hover:border-[#193B2B] whitespace-nowrap"
          >
            Your Takeaways
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#193B2B] transition-colors py-1 hover:border-b hover:border-[#193B2B] whitespace-nowrap"
          >
            How It Works
          </a>
          <a
            href="#faqs"
            className="hover:text-[#193B2B] transition-colors py-1 hover:border-b hover:border-[#193B2B] whitespace-nowrap"
          >
            FAQs
          </a>
          <button
            type="button"
            onClick={onNavigateCompanion}
            className="text-[#193B2B] hover:underline font-bold transition-colors py-1 whitespace-nowrap cursor-pointer"
          >
            My Reset
          </button>
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            onClick={onNavigateCompanion}
            type="button"
            className="px-3.5 sm:px-4 py-2 text-xs font-semibold tracking-wider uppercase border border-stone-300 hover:border-stone-400 bg-white text-stone-800 rounded-xl transition-all whitespace-nowrap min-h-[40px] flex items-center justify-center cursor-pointer shadow-2xs hover:bg-stone-50"
          >
            My Reset
          </button>
          <button
            onClick={onScrollToRegister}
            type="button"
            className="px-4 sm:px-5 py-2.5 text-xs font-semibold tracking-wider uppercase bg-[#193B2B] text-white rounded-xl hover:bg-[#13241C] transition-all duration-200 shadow-sm active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#193B2B] focus-visible:ring-offset-2 whitespace-nowrap min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            Reserve Spot
          </button>
        </div>
      </div>
    </header>
  );
};
