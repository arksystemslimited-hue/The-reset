import React from 'react';
import {
  CalendarDays,
  BookOpen,
  CalendarCheck,
  Users,
  Compass,
  Sparkles,
} from 'lucide-react';

export const ExpectationSection: React.FC = () => {
  const weeks = [
    {
      week: 'Week 1',
      title: 'Reflect',
      subtitle: 'Understand the year you lived',
      description: 'Review the year, identify recurring patterns, evaluate decisions, and capture essential lessons.',
    },
    {
      week: 'Week 2',
      title: 'Rebuild',
      subtitle: 'Financial wellbeing & habits',
      description: 'Explore personal financial wellbeing and develop more intentional, sustainable money habits.',
    },
    {
      week: 'Week 3',
      title: 'Restore',
      subtitle: 'Health & daily vitality',
      description: 'Explore practical, realistic approaches to sleep, nutrition, movement, and everyday stress management.',
    },
    {
      week: 'Week 4',
      title: 'Realign',
      subtitle: 'Your next 90-day roadmap',
      description: 'Connect your insights, select 3–5 core priorities, and finalize a practical 90-day action plan.',
    },
  ];

  const deliveryFormats = [
    {
      title: 'Daily Guided Prompts',
      description: 'Bite-sized, thoughtful exercises designed to fit your day without feeling overwhelming.',
      icon: CalendarCheck,
    },
    {
      title: 'The Participant Workbook',
      description: 'Your structured guided journal for exercises, audit worksheets, and strategic roadmaps.',
      icon: BookOpen,
    },
    {
      title: 'Practical Learning Sessions',
      description: 'Planned expert-led discussions and practical frameworks on money and wellbeing (guest sessions as confirmed).',
      icon: Sparkles,
    },
    {
      title: 'Community & Accountability',
      description: 'A dedicated group to stay focused alongside fellow participants taking intentional action.',
      icon: Users,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF8F5] border-t border-stone-200 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F5D47] mb-3">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>How It Works</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#151817] tracking-tight mb-4 text-balance">
            A month of reflection, learning, and action.
          </h2>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed text-balance">
            The experience is designed to combine guided reflection, workbook exercises, practical learning sessions, and community accountability.
          </p>
        </div>

        {/* 4 Weekly Stages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {weeks.map((item, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:border-[#C96B4B]/40 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C96B4B] block mb-2">
                  {item.week}
                </span>
                <h3 className="font-serif text-xl font-bold text-stone-900 mb-1">
                  {item.title}
                </h3>
                <p className="text-xs font-semibold text-stone-500 mb-3">
                  {item.subtitle}
                </p>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Delivery Formats */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500 mb-6 pb-2 border-b border-stone-100">
            <Compass className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
            <span>How You Will Learn &amp; Engage</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {deliveryFormats.map((format, idx) => {
              const Icon = format.icon;
              return (
                <div key={idx} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-stone-200 text-[#542F3A] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 mb-1">
                      {format.title}
                    </h4>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {format.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
