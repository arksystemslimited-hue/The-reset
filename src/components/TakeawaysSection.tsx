import React from 'react';
import {
  FileText,
  Repeat,
  Wallet,
  Activity,
  Target,
  CalendarCheck,
  Check,
} from 'lucide-react';

export const TakeawaysSection: React.FC = () => {
  const takeaways = [
    {
      title: 'A completed personal year review',
      description: 'A thoughtful record of your milestones, setbacks, decisions, and essential lessons.',
      icon: FileText,
    },
    {
      title: 'A clearer understanding of habits & patterns',
      description: 'Identify the recurring loops that propelled you forward or quietly held you back.',
      icon: Repeat,
    },
    {
      title: 'A personal financial wellbeing plan',
      description: 'A realistic 90-day cashflow, debt prioritization, and emergency buffer strategy.',
      icon: Wallet,
    },
    {
      title: 'A practical health & wellbeing action plan',
      description: 'Achievable daily routines for sleep, movement, stress relief, and sustainable vitality.',
      icon: Activity,
    },
    {
      title: 'Three to five clear priorities',
      description: 'Cut through goal clutter to focus your time and energy on what genuinely matters.',
      icon: Target,
    },
    {
      title: 'A structured 90-day action plan',
      description: 'Specific milestones, execution steps, and built-in accountability for Q1.',
      icon: CalendarCheck,
    },
  ];

  return (
    <section
      id="takeaways"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-stone-200 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F5D47] mb-3">
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Tangible Outputs</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#151817] tracking-tight mb-4 text-balance">
            Leave with more than resolutions.
          </h2>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed text-balance">
            The goal isn&apos;t simply to finish 30 days feeling inspired. It&apos;s to leave with a clearer understanding of your year and practical tools you can continue using.
          </p>
        </div>

        {/* 6 Takeaway Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {takeaways.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-stone-200/90 hover:border-stone-300 transition-colors duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 text-[#1B3629] flex items-center justify-center mb-3.5 shadow-2xs">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-stone-500 italic max-w-md mx-auto">
          Intended tangible outputs of active participation throughout the 30-day guided workbook and prompts.
        </p>
      </div>
    </section>
  );
};
