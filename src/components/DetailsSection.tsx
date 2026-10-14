import React from 'react';
import { Calendar, Clock, Monitor, Banknote, ArrowDown } from 'lucide-react';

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
      subtext: 'Structured daily steps and check-ins',
      icon: Clock,
    },
    {
      label: 'Format',
      value: 'Online',
      subtext: 'Virtual, accessible from anywhere',
      icon: Monitor,
    },
    {
      label: 'Fee',
      value: 'KSh 1,000',
      subtext: 'Inclusive of the participant workbook',
      icon: Banknote,
    },
  ];

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-t border-stone-200">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#1B3629] mb-3">
          Key Particulars
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-8">
          Dates, Duration, and Fee
        </h2>

        {/* Easy-to-scan grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-10 text-left">
          {details.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-xl bg-[#FAF8F5] border border-stone-200 hover:border-stone-300 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-white border border-stone-200 text-[#1B3629] flex items-center justify-center mb-2">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                  {item.label}
                </p>
                <p className="text-base sm:text-lg font-bold text-stone-900 mt-0.5 leading-snug">
                  {item.value}
                </p>
                <p className="text-xs text-stone-500 mt-1">{item.subtext}</p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <button
          onClick={onReserveClick}
          className="w-full sm:w-auto px-8 py-3.5 bg-[#1B3629] hover:bg-[#13241C] text-white font-semibold text-sm sm:text-base tracking-wider uppercase rounded-lg shadow-md hover:shadow-lg transition-all inline-flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <span>Reserve your spot for The Reset</span>
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
