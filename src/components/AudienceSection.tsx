import React from 'react';
import { Check, Users, ArrowUpRight } from 'lucide-react';

export const AudienceSection: React.FC = () => {
  const points = [
    'Understand the patterns behind their successes and setbacks.',
    'Gain clarity about their goals and priorities.',
    'Grow personally and as a leader.',
    'Build better habits, accountability, and follow-through.',
    'Stop repeating the same cycles and make more deliberate decisions.',
  ];

  return (
    <section id="who-its-for" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF8F5] scroll-mt-20">
      <div className="max-w-2xl mx-auto">
        {/* Section Kicker */}
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2F5D47] mb-4">
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>Intended Participants</span>
        </div>

        {/* Headline */}
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-4 leading-snug">
          Who Is It For?
        </h2>

        <p className="text-base sm:text-lg text-[#363E3B] mb-8 leading-relaxed">
          The Reset is for anyone who wants to approach the coming year more intentionally, including people who want to:
        </p>

        {/* Points list */}
        <ul className="space-y-3.5 mb-10" role="list">
          {points.map((point, index) => (
            <li
              key={index}
              className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:border-[#C96B4B]/40 transition-colors duration-200"
            >
              <div className="mt-0.5 w-5 h-5 rounded-full bg-[#542F3A]/10 text-[#542F3A] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
              </div>
              <span className="text-sm sm:text-base text-stone-800 leading-snug font-medium">
                {point}
              </span>
            </li>
          ))}
        </ul>

        {/* Reassuring note */}
        <div className="p-6 rounded-2xl bg-[#F4EFEB] border border-stone-200/90 text-stone-800 flex items-start gap-3.5 shadow-2xs">
          <ArrowUpRight className="w-5 h-5 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm sm:text-base leading-relaxed text-[#242927] italic font-serif">
            &ldquo;You don&apos;t need to have everything figured out. You only need to be willing to reflect honestly and take intentional steps forward.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
};
