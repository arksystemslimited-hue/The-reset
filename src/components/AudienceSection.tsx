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
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FAF8F5]">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#1B3629] mb-4">
          <Users className="w-4 h-4" />
          <span>Intended Participants</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-4">
          Who Is It For?
        </h2>

        <p className="text-base sm:text-lg text-[#343A37] mb-8 leading-relaxed">
          The Reset is for anyone who wants to approach the coming year more intentionally, including people who want to:
        </p>

        <ul className="space-y-3.5 mb-10">
          {points.map((point, index) => (
            <li
              key={index}
              className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-xl bg-white border border-stone-200 shadow-2xs hover:border-[#1B3629]/40 transition-colors"
            >
              <div className="mt-0.5 w-5 h-5 rounded-full bg-[#1B3629]/10 text-[#1B3629] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
              <span className="text-sm sm:text-base text-stone-800 leading-snug font-medium">
                {point}
              </span>
            </li>
          ))}
        </ul>

        {/* Reassuring note */}
        <div className="p-5 sm:p-6 rounded-xl bg-stone-100/90 border border-stone-200 text-stone-800 flex items-start gap-3">
          <ArrowUpRight className="w-5 h-5 text-[#1B3629] shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base leading-relaxed text-stone-700 italic">
            &ldquo;You don&apos;t need to have everything figured out. You only need to be willing to reflect honestly and take intentional steps forward.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
};
