import React from 'react';
import { Compass, BookCheck, Lightbulb, CompassIcon } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const points = [
    {
      title: 'Reflect honestly',
      description: 'Understand your progress, setbacks, decisions, and lessons.',
      icon: BookCheck,
    },
    {
      title: 'Learn practically',
      description: 'Gain useful knowledge and tools for everyday life.',
      icon: Lightbulb,
    },
    {
      title: 'Move intentionally',
      description: 'Turn insights into priorities, habits, and achievable action plans.',
      icon: CompassIcon,
    },
  ];

  return (
    <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        {/* Section Kicker */}
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F5D47] mb-4">
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>Why The Reset?</span>
        </div>

        {/* Section Heading */}
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#151817] tracking-tight mb-8 leading-tight text-balance">
          Don&apos;t carry the same year into a new one.
        </h2>

        {/* Body copy */}
        <div className="space-y-6 text-[#242927] text-base sm:text-lg leading-relaxed font-normal">
          <p>
            Another year is coming to an end. Perhaps some of your plans worked out. Perhaps others didn&apos;t. You may have achieved more than you expected in some areas and struggled in others.
          </p>

          <p>
            But meaningful progress requires more than setting new goals. It requires understanding your experiences, recognising recurring patterns, and deciding what needs to change.
          </p>

          <p className="font-medium text-[#151817]">
            The Reset gives you structured time to pause, reflect, learn, and prepare for the next chapter with greater intention.
          </p>
        </div>

        {/* 3 Supporting Points */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-10">
          {points.map((pt, idx) => {
            const Icon = pt.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:border-[#1B3629]/30 transition-all duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-stone-200 text-[#1B3629] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 mb-1.5">
                    {pt.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                    {pt.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlighted Editorial Quote Callout */}
        <div className="mt-8 p-8 sm:p-10 rounded-3xl bg-[#1B3629] text-white text-center relative overflow-hidden shadow-lg border-t-2 border-[#C5A059]/40">
          <p className="text-xs uppercase tracking-[0.22em] text-[#DFCA9B] font-semibold mb-3">
            Core Campaign Line
          </p>
          <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
            &ldquo;Don&apos;t start over. Start wiser.&rdquo;
          </blockquote>
          <p className="text-emerald-100/80 text-xs sm:text-sm mt-3 font-normal max-w-lg mx-auto">
            The Reset combines personal reflection with actionable learning around financial wellbeing, health, and intentional goal-setting.
          </p>
        </div>
      </div>
    </section>
  );
};
