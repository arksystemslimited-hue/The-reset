import React from 'react';

interface HeaderProps {
  onScrollToRegister: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onScrollToRegister }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#151817]">
            The Reset
          </span>
          <span className="hidden sm:inline-block text-xs uppercase tracking-widest text-stone-500 font-semibold border-l border-stone-300 pl-3">
            30-Day Guided Journey
          </span>
        </div>

        <div>
          <button
            onClick={onScrollToRegister}
            className="px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide uppercase bg-[#1B3629] text-white rounded hover:bg-[#13241C] transition-all shadow-sm active:scale-[0.98]"
          >
            Reserve Spot
          </button>
        </div>
      </div>
    </header>
  );
};
