import React, { useState } from 'react';
import { Menu, X, ArrowRight, Compass } from 'lucide-react';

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
    { label: 'Discover', path: '/discover' },
    { label: 'Experiences', path: '/experiences' },
    { label: 'Communities', path: '/community' },
    { label: 'The Commons', path: '/insights' },
    { label: 'About', path: '/about' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#C96B4B]/98 backdrop-blur-md border-b border-[#B25738] shadow-sm transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single text element in Manrope) */}
        <a
          href="/"
          onClick={(e) => handleNav('/', e)}
          className="group flex items-center gap-3 text-white hover:text-[#F7F2EA] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src="/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png"
            alt="The Reset logo"
            className="w-9 h-9 sm:w-10 sm:h-10 object-contain rounded-full shadow-md ring-1 ring-white/30"
            width={40}
            height={40}
          />
          <div className="flex flex-col">
            <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              The Reset
            </span>
          </div>
        </a>

        {/* Zone 2: 4-5 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8 text-sm font-medium text-[#F7F2EA]/85"
        >
          {navLinks.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.path !== '/' && currentPath.startsWith(item.path)) ||
              (item.path === '/experiences' && currentPath.startsWith('/programme'));

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(item.path, e)}
                className={`transition-colors whitespace-nowrap shrink-0 relative py-1 ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-[#F7F2EA]/85 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F7F2EA] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Sign In / My Reset & Primary Action (Join The Reset) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onNavigateCompanion}
            type="button"
            className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-all whitespace-nowrap cursor-pointer"
          >
            Sign In
          </button>

          <button
            onClick={onScrollToRegister}
            type="button"
            className="px-4 sm:px-5 py-2.5 text-xs font-bold tracking-wide bg-[#542F3A] hover:bg-[#43232C] text-white rounded-xl transition-all duration-200 shadow-md active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#C96B4B] whitespace-nowrap min-h-[40px] flex items-center justify-center cursor-pointer border border-[#542F3A]/60"
          >
            <span>Join The Reset</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl border border-white/30 text-white hover:bg-white/10 cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#BA5E3E] border-b border-[#A65437] px-4 pt-3 pb-6 space-y-3 shadow-xl animate-in slide-in-from-top-2">
          <div className="flex flex-col space-y-1 text-sm font-medium">
            <a
              href="/"
              onClick={(e) => handleNav('/', e)}
              className="px-3 py-2.5 rounded-xl text-white hover:bg-black/10 font-semibold"
            >
              Home
            </a>
            {navLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(item.path, e)}
                className="px-3 py-2.5 rounded-xl text-white/90 hover:text-white hover:bg-black/10"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-white/20 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onNavigateCompanion) onNavigateCompanion();
                }}
                className="text-left px-3 py-2.5 rounded-xl text-white font-semibold hover:bg-black/10 flex items-center justify-between"
              >
                <span>My Reset · Member Space</span>
                <Compass className="w-4 h-4 text-[#F7F2EA]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
