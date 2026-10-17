import React from 'react';
import { Compass } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-2xl mx-auto">
        {/* Section Kicker */}
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2F5D47] mb-4">
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>The Philosophy</span>
        </div>

        {/* Section Title */}
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-8 leading-snug">
          What Is The Reset, and Why Does It Matter?
        </h2>

        {/* Body Copy */}
        <div className="space-y-6 text-[#242927] text-base sm:text-lg leading-relaxed font-normal">
          <p>
            Every year leaves us with experiences, decisions, achievements, disappointments, and lessons. Yet many people rush into January with new resolutions without taking time to understand what the previous year taught them.
          </p>

          <p className="font-medium text-[#151817]">
            The Reset creates space to pause, reflect honestly, and move forward wiser.
          </p>

          <p>
            Inspired by the principle of{' '}
            <span className="font-serif italic text-stone-900 font-semibold bg-[#FAF8F5] px-1 py-0.5 rounded">
              &ldquo;Foresight with Insight from Hindsight,&rdquo;
            </span>{' '}
            the experience helps you decide what to continue, what to change, what to let go of, and what deserves renewed commitment.
          </p>
        </div>

        {/* Highlighted Editorial Callout */}
        <div className="mt-12 p-8 sm:p-10 rounded-2xl bg-[#1B3629] text-white text-center relative overflow-hidden shadow-lg border-t-2 border-[#C5A059]/40">
          <p className="text-xs uppercase tracking-[0.2em] text-[#DFCA9B] font-semibold mb-3">
            Core Principle
          </p>
          <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
            &ldquo;Don&apos;t start over. Start wiser.&rdquo;
          </blockquote>
          <p className="text-emerald-100/80 text-xs sm:text-sm mt-3 font-normal max-w-md mx-auto">
            A purposeful 30-day container for self-examination, alignment, and momentum.
          </p>
        </div>
      </div>
    </section>
  );
};
