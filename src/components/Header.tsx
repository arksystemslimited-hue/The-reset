import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, Compass, ChevronDown } from 'lucide-react';

interface HeaderProps {
  onScrollToRegister: () => void;
  onNavigateCompanion?: () => void;
  onNavigatePage?: (path: string) => void;
  currentPath?: string;
}

interface NavDropdownGroup {
  id: string;
  label: string;
  matchPaths: string[];
  items: { label: string; path: string; sub?: string }[];
}

export const Header: React.FC<HeaderProps> = ({
  onScrollToRegister,
  onNavigateCompanion,
  onNavigatePage,
  currentPath = '/',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNav = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    if (path === '/companion' && onNavigateCompanion) {
      onNavigateCompanion();
      return;
    }
    if (onNavigatePage) {
      onNavigatePage(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const dropdownGroups: NavDropdownGroup[] = [
    {
      id: 'about',
      label: 'About',
      matchPaths: ['/about', '/discover', '/faq'],
      items: [
        { label: 'About The Reset', path: '/about', sub: 'Philosophy & story' },
        { label: 'The Four Pillars', path: '/discover', sub: 'Grow, Discover, Connect, Move' },
        { label: 'Frequently Asked Questions', path: '/faq', sub: 'Membership & participation' },
      ],
    },
    {
      id: 'membership',
      label: 'Membership',
      matchPaths: ['/membership', '/companion', '/community'],
      items: [
        { label: 'Community & Annual Membership', path: '/membership', sub: 'Free entry · Optional KES 1,000/yr' },
        { label: 'MyReset Workspace', path: '/companion', sub: 'Digital environment' },
        { label: 'Community & Circles', path: '/community', sub: 'Gatherings & accountability' },
      ],
    },
    {
      id: 'programmes',
      label: 'Programmes',
      matchPaths: ['/programmes', '/experiences', '/programme', '/insights'],
      items: [
        { label: 'The 30-Day Reset & Programmes', path: '/programmes', sub: 'Included in membership' },
        { label: 'The Commons Library', path: '/insights', sub: 'Essays & practical guides' },
      ],
    },
  ];

  const isGroupActive = (paths: string[]) =>
    paths.some((p) => currentPath === p || currentPath.startsWith(`${p}/`));

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 bg-[#C96B4B]/98 backdrop-blur-md border-b border-[#B25738] shadow-sm transition-colors"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Emblem & Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNav('/', e)}
          className="group flex items-center gap-3 text-white hover:text-[#F7F2EA] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src="/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png"
            alt="The Reset emblem"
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

        {/* Zone 2: Primary Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#F7F2EA]/90"
        >
          {dropdownGroups.map((group) => {
            const active = isGroupActive(group.matchPaths);
            const isOpen = openDropdown === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => setOpenDropdown(group.id)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1 py-2 whitespace-nowrap cursor-pointer transition-colors ${
                    active || isOpen
                      ? 'text-white font-semibold'
                      : 'text-[#F7F2EA]/85 hover:text-white'
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-1 w-64 z-50">
                    <div className="bg-white rounded-2xl border border-[#E2D9C8] shadow-xl p-2 text-[#292725]">
                      {group.items.map((item) => {
                        const itemActive =
                          currentPath === item.path || currentPath.startsWith(`${item.path}/`);
                        return (
                          <a
                            key={item.path}
                            href={item.path}
                            onClick={(e) => handleNav(item.path, e)}
                            className={`block px-3.5 py-2.5 rounded-xl transition-colors ${
                              itemActive
                                ? 'bg-[#F7F2EA] text-[#542F3A]'
                                : 'hover:bg-[#F7F2EA] text-[#292725]'
                            }`}
                          >
                            <span className="font-display font-bold text-xs block text-[#542F3A]">
                              {item.label}
                            </span>
                            {item.sub && (
                              <span className="text-[11px] text-[#54504B] block mt-0.5">
                                {item.sub}
                              </span>
                            )}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <a
            href="/conversations"
            onClick={(e) => handleNav('/conversations', e)}
            className={`py-2 whitespace-nowrap transition-colors relative ${
              currentPath.startsWith('/conversations')
                ? 'text-white font-semibold'
                : 'text-[#F7F2EA]/85 hover:text-white'
            }`}
          >
            Conversations
          </a>

          <a
            href="/institutional"
            onClick={(e) => handleNav('/institutional', e)}
            className={`py-2 whitespace-nowrap transition-colors relative ${
              currentPath.startsWith('/institutional') || currentPath.startsWith('/organisations')
                ? 'text-white font-semibold'
                : 'text-[#F7F2EA]/85 hover:text-white'
            }`}
          >
            Institutional
          </a>

          <a
            href="/contact"
            onClick={(e) => handleNav('/contact', e)}
            className={`py-2 whitespace-nowrap transition-colors relative ${
              currentPath.startsWith('/contact')
                ? 'text-white font-semibold'
                : 'text-[#F7F2EA]/85 hover:text-white'
            }`}
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: MyReset & Join The Reset CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onNavigateCompanion}
            type="button"
            className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-white/95 hover:text-white hover:bg-white/10 rounded-xl transition-all whitespace-nowrap cursor-pointer"
          >
            MyReset
          </button>

          <button
            onClick={onScrollToRegister}
            type="button"
            className="px-4 sm:px-5 py-2.5 text-xs font-bold tracking-wide bg-[#542F3A] hover:bg-[#3E212A] text-white rounded-xl transition-all duration-200 shadow-md active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#C96B4B] whitespace-nowrap min-h-[40px] flex items-center justify-center cursor-pointer border border-[#542F3A]/60"
          >
            <span>Join The Reset — It&apos;s Free</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-white/30 text-white hover:bg-white/10 cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#BA5E3E] border-b border-[#A65437] px-4 pt-3 pb-6 space-y-4 shadow-xl max-h-[82vh] overflow-y-auto">
          <div className="space-y-1 text-sm font-medium">
            <a
              href="/"
              onClick={(e) => handleNav('/', e)}
              className="block px-3 py-2 rounded-xl text-white hover:bg-black/10 font-semibold"
            >
              Home
            </a>

            {dropdownGroups.map((group) => (
              <div key={group.id} className="pt-2">
                <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#F7F2EA]/75 block mb-1">
                  {group.label}
                </span>
                {group.items.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => handleNav(item.path, e)}
                    className="block px-3 py-2 rounded-xl text-white/95 hover:text-white hover:bg-black/10 text-xs sm:text-sm"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            ))}

            <div className="pt-2 border-t border-white/15 space-y-1">
              <a
                href="/conversations"
                onClick={(e) => handleNav('/conversations', e)}
                className="block px-3 py-2 rounded-xl text-white hover:bg-black/10"
              >
                Conversations (Identity Series)
              </a>
              <a
                href="/institutional"
                onClick={(e) => handleNav('/institutional', e)}
                className="block px-3 py-2 rounded-xl text-white hover:bg-black/10"
              >
                Institutional Services
              </a>
              <a
                href="/contact"
                onClick={(e) => handleNav('/contact', e)}
                className="block px-3 py-2 rounded-xl text-white hover:bg-black/10"
              >
                Contact / Get Involved
              </a>
            </div>

            <div className="pt-2 border-t border-white/20 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleNav('/companion')}
                className="text-left px-3 py-2.5 rounded-xl text-white font-semibold hover:bg-black/10 flex items-center justify-between cursor-pointer"
              >
                <span>Open MyReset Workspace</span>
                <Compass className="w-4 h-4 text-[#F7F2EA]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
