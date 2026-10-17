import React from 'react';
import { Layers, CheckCircle2, ArrowRight } from 'lucide-react';

interface Pillar {
  number: string;
  name: string;
  subtitle: string;
  summary: string;
  workOnHeader: string;
  points: string[];
  takeaway: string;
  disclaimer?: string;
}

export const FourPillarsSection: React.FC = () => {
  const pillars: Pillar[] = [
    {
      number: '01',
      name: 'REFLECT',
      subtitle: 'Understand Your Year',
      summary:
        "Review the year you've lived. Identify your wins, challenges, unfinished goals, decisions, recurring patterns, and the lessons worth carrying forward.",
      workOnHeader: "What you'll work on:",
      points: [
        'Reviewing meaningful experiences and milestones.',
        'Recognising habits and patterns that helped or hindered progress.',
        'Identifying what to continue, change, or leave behind.',
      ],
      takeaway: 'A personal year-in-review and a clearer understanding of your next priorities.',
    },
    {
      number: '02',
      name: 'REBUILD',
      subtitle: 'Financial Wellbeing',
      summary:
        'Develop a more intentional relationship with money and understand how everyday financial decisions influence your plans.',
      workOnHeader: 'Topics may include:',
      points: [
        'Budgeting and managing everyday expenses.',
        'Building savings and preparing for unexpected costs.',
        'Understanding and prioritising debt.',
        'Setting realistic financial goals.',
        'Developing sustainable money habits.',
      ],
      takeaway: 'A practical financial review and a realistic 90-day money plan.',
      disclaimer: 'Provides general financial education, not personalised investment or financial advice.',
    },
    {
      number: '03',
      name: 'RESTORE',
      subtitle: 'Health and Wellbeing',
      summary:
        'Explore the everyday habits and choices that support physical and mental wellbeing, with guidance from qualified professionals where available.',
      workOnHeader: 'Topics may include:',
      points: [
        'Sleep, movement, and sustainable routines.',
        'Everyday nutrition and healthy habits.',
        'Stress management and personal wellbeing.',
        'Preventive health awareness and knowing when to seek professional guidance.',
      ],
      takeaway: 'A simple, realistic personal wellbeing plan and a set of achievable habits.',
      disclaimer: 'Educational wellbeing guidance; not a medical service or promise of health outcomes.',
    },
    {
      number: '04',
      name: 'REALIGN',
      subtitle: 'Design Your Next Chapter',
      summary:
        'Bring together the lessons from your year review, finances, and wellbeing to create a more intentional direction for the year ahead.',
      workOnHeader: "What you'll work on:",
      points: [
        'Clarifying what matters most.',
        'Selecting meaningful priorities.',
        'Turning broad ambitions into practical next steps.',
        'Setting milestones and building accountability.',
      ],
      takeaway: 'A personal 90-day action plan with priorities, milestones, and clear next steps.',
    },
  ];

  return (
    <section
      id="pillars"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F4EFEB]/40 border-t border-stone-200/80 scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F5D47] mb-3">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>The Core Framework</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#151817] tracking-tight mb-4 text-balance">
            Four pillars. One intentional reset.
          </h2>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed text-balance">
            Your next chapter is shaped not only by what you want to achieve, but also by the habits, decisions, and foundations that support your life.
          </p>
        </div>

        {/* 2x2 Grid of Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {pillars.map((pillar) => (
            <div
              key={pillar.number}
              className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Pillar Header */}
                <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-stone-100">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xs font-bold tracking-wider text-[#2F5D47]">
                      PILLAR {pillar.number}
                    </span>
                    <span className="text-stone-300">·</span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      {pillar.name}
                    </span>
                  </div>
                </div>

                <h3 className="font-serif text-2xl font-bold text-[#151817] tracking-tight mb-3">
                  {pillar.subtitle}
                </h3>

                <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6 font-normal">
                  {pillar.summary}
                </p>

                {/* Work On / Topics */}
                <div className="mb-6">
                  <p className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-3">
                    {pillar.workOnHeader}
                  </p>
                  <ul className="space-y-2.5" role="list">
                    {pillar.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700">
                        <CheckCircle2 className="w-4 h-4 text-[#2F5D47] shrink-0 mt-0.5" aria-hidden="true" />
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Takeaway & Optional Disclaimer */}
              <div className="pt-4 border-t border-stone-100 space-y-2">
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3629] block mb-1">
                    Your Takeaway
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-stone-800 leading-snug">
                    {pillar.takeaway}
                  </p>
                </div>

                {pillar.disclaimer && (
                  <p className="text-[11px] text-stone-500 italic px-1">
                    Note: {pillar.disclaimer}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Section Footnote */}
        <p className="text-center text-xs text-stone-500 mt-8 max-w-xl mx-auto">
          Intended programme learning areas delivered through structured reflection prompts, workbook exercises, and verified guest sessions.
        </p>
      </div>
    </section>
  );
};
