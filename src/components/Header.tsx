import React, { useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

interface HeaderProps {
  onScrollToRegister: () => void;
  onNavigateCompanion?: () => void;
  onNavigatePage?: (path: string) => void;
  currentPath?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onScrollToRegister,
  onNavigateCompanion,
  onNavigatePage,
  currentPath = '/',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigatePage) {
      onNavigatePage(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const navLinks = [
    { label: 'Programme', path: '/programme' },
    { label: 'Community', path: '/community' },
    { label: 'Insights', path: '/insights' },
    { label: 'FAQs', path: '/faq' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Zone 1: Official Brand Symbol & Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNav('/', e)}
          className="group flex items-center gap-2.5 text-stone-900 hover:text-[#193B2B] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src="/the-reset-symbol.png"
            alt="The Reset official brand symbol"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
            width={36}
            height={36}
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

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-xs font-semibold uppercase tracking-wider text-stone-600"
        >
          <a
            href="/"
            onClick={(e) => handleNav('/', e)}
            className={`py-1 transition-colors whitespace-nowrap ${
              currentPath === '/' ? 'text-[#193B2B] font-bold border-b-2 border-[#193B2B]' : 'hover:text-[#193B2B]'
            }`}
          >
            Home
          </a>
          {navLinks.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleNav(item.path, e)}
              className={`py-1 transition-colors whitespace-nowrap ${
                currentPath.startsWith(item.path)
                  ? 'text-[#193B2B] font-bold border-b-2 border-[#193B2B]'
                  : 'hover:text-[#193B2B]'
              }`}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onNavigateCompanion}
            className="text-[#193B2B] hover:underline font-bold transition-colors py-1 whitespace-nowrap cursor-pointer"
          >
            My Reset
          </button>
        </nav>

        {/* Zone 3: Actions & Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            onClick={onNavigateCompanion}
            type="button"
            className="hidden sm:flex px-3.5 sm:px-4 py-2 text-xs font-semibold tracking-wider uppercase border border-stone-300 hover:border-stone-400 bg-white text-stone-800 rounded-xl transition-all whitespace-nowrap min-h-[40px] items-center justify-center cursor-pointer shadow-2xs hover:bg-stone-50"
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

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-3 pb-6 space-y-3 shadow-lg animate-in slide-in-from-top-2">
          <div className="flex flex-col space-y-2 text-sm font-semibold">
            <a
              href="/"
              onClick={(e) => handleNav('/', e)}
              className="px-3 py-2 rounded-xl text-stone-800 hover:bg-stone-50"
            >
              Home
            </a>
            {navLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(item.path, e)}
                className="px-3 py-2 rounded-xl text-stone-800 hover:bg-stone-50"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onNavigateCompanion) onNavigateCompanion();
              }}
              className="text-left px-3 py-2 rounded-xl text-[#193B2B] font-bold hover:bg-stone-50"
            >
              My Reset (Participant Space)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
