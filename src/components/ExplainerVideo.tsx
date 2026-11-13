import React from 'react';
import { Film } from 'lucide-react';

export const ExplainerVideo: React.FC = () => {
  return (
    <section
      id="explainer-video"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#F4EFEB]/60 border-y border-stone-200/80 scroll-mt-20"
    >
      <div className="max-w-xl mx-auto text-center">
        {/* Section Kicker */}
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C96B4B] mb-3">
          <Film className="w-4 h-4" aria-hidden="true" />
          <span>Explainer Video</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#151817] tracking-tight mb-3">
          Why The Reset was created
        </h2>

        <p className="text-sm sm:text-base text-stone-600 mb-8 max-w-md mx-auto leading-relaxed">
          Watch this quick overview on taking intentional time to review your year before setting new goals.
        </p>

        {/* Responsive vertical player (9:16 aspect ratio) with refined frame */}
        <div className="max-w-[340px] sm:max-w-[360px] mx-auto rounded-2xl overflow-hidden shadow-xl border border-stone-300/90 bg-black">
          <div className="relative w-full aspect-[9/16]">
            <iframe
              className="absolute inset-0 w-full h-full"
              src="https://www.youtube.com/embed/1RgeqxF_-7w?rel=0&modestbranding=1"
              title="The Reset - Explainer Video"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>

        <p className="text-xs text-stone-500 mt-4 font-normal">
          Streamed in-place. You will stay on this page while watching.
        </p>
      </div>
    </section>
  );
};
