import React from 'react';
import { Compass, Sparkles } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#1B3629] mb-4">
          <Compass className="w-4 h-4" />
          <span>The Philosophy</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#151817] tracking-tight mb-8">
          What Is The Reset, and Why Does It Matter?
        </h2>

        <div className="space-y-6 text-[#222624] text-base sm:text-lg leading-relaxed">
          <p>
            Every year leaves us with experiences, decisions, achievements, disappointments, and lessons. Yet many people rush into January with new resolutions without taking time to understand what the previous year taught them.
          </p>

          <p>
            The Reset creates space to pause, reflect honestly, and move forward wiser.
          </p>

          <p>
            Inspired by the principle of{' '}
            <span className="font-serif italic text-stone-900 font-medium">
              &ldquo;Foresight with Insight from Hindsight,&rdquo;
            </span>{' '}
            the experience helps you decide what to continue, what to change, what to let go of, and what deserves renewed commitment.
          </p>
        </div>

        {/* Highlighted Banner Callout */}
        <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#1B3629] text-white text-center relative overflow-hidden shadow-md">
          <div className="absolute top-2 right-3 opacity-10">
            <Sparkles className="w-24 h-24" />
          </div>
          <p className="text-xs uppercase tracking-widest text-emerald-200/90 font-semibold mb-2">
            Core Reminder
          </p>
          <p className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
            &ldquo;Don&apos;t start over. Start wiser.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
};
