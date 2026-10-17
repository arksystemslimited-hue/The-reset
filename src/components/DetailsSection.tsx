import React from 'react';
import { Calendar, Clock, Monitor, Banknote, BookOpen, ArrowDown } from 'lucide-react';

interface DetailsSectionProps {
  onReserveClick: () => void;
}

export const DetailsSection: React.FC<DetailsSectionProps> = ({ onReserveClick }) => {
  const details = [
    {
      label: 'Start Date',
      value: '15 November 2026',
      subtext: 'Begins promptly for all participants',
      icon: Calendar,
    },
    {
      label: 'Duration',
      value: '30 Days',
      subtext: 'Structured daily steps & check-ins',
      icon: Clock,
    },
    {
      label: 'Format',
      value: 'Virtual (Online)',
      subtext: 'Accessible from anywhere',
      icon: Monitor,
    },
    {
      label: 'Participation Fee',
      value: 'KSh 1,000',
      subtext: 'Full access for the entire 30 days',
      icon: Banknote,
    },
    {
      label: 'Included Material',
      value: 'Participant Workbook',
      subtext: 'Guided exercises, audits & 90-day plan',
      icon: BookOpen,
    },
  ];

  return (
    <section id="details" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-stone-200 scroll-mt-20">
      <div className="max-w-3xl mx-auto text-center">
        {/* Section Kicker */}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2F5D47] mb-3">
          Key Particulars
        </p>

        {/* Section Title */}
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#151817] tracking-tight mb-2 leading-tight">
          The Reset — Q4 Edition
        </h2>
        <p className="text-stone-600 text-sm sm:text-base mb-8 max-w-md mx-auto">
          Everything you need to know about the upcoming November cohort.
        </p>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4 mb-10 text-left">
          {details.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200/90 hover:border-stone-300 transition-colors duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-white border border-stone-200/90 text-[#1B3629] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    {item.label}
                  </p>
                  <p className="text-base sm:text-lg font-bold text-stone-900 mt-1 leading-snug tabular-nums">
                    {item.value}
                  </p>
                </div>
                <p className="text-xs text-stone-500 mt-2 font-normal">{item.subtext}</p>
              </div>
            );
          })}
        </div>

        {/* CTA Button */}
        <button
          onClick={onReserveClick}
          type="button"
          className="w-full sm:w-auto px-8 py-3.5 sm:py-4 bg-[#1B3629] hover:bg-[#13241C] text-white font-semibold text-xs sm:text-sm tracking-[0.14em] uppercase rounded-xl shadow-md hover:shadow-lg transition-all duration-200 inline-flex items-center justify-center gap-2.5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#1B3629] focus-visible:ring-offset-2 min-h-[48px] cursor-pointer"
        >
          <span>Reserve Your Spot</span>
          <ArrowDown className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
