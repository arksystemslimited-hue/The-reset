import React from 'react';
import { Film } from 'lucide-react';

export const ExplainerVideo: React.FC = () => {
  return (
    <section id="explainer-video" className="py-12 sm:py-16 px-4 sm:px-6 bg-[#F3EFEA]/60 border-y border-stone-200/80">
      <div className="max-w-xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B3629] mb-3">
          <Film className="w-4 h-4" />
          <span>Explainer Video</span>
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#151817] mb-2">
          Why The Reset was created
        </h2>
        <p className="text-sm text-stone-600 mb-8 max-w-md mx-auto">
          Watch this quick overview on taking intentional time to review your year before setting new goals.
        </p>

        {/* Responsive vertical player (9:16 aspect ratio) */}
        <div className="max-w-[340px] sm:max-w-[360px] mx-auto rounded-2xl overflow-hidden shadow-lg border border-stone-300/80 bg-black">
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

        <p className="text-xs text-stone-500 mt-4">
          Streamed in-place. You will stay on this page while watching.
        </p>
      </div>
    </section>
  );
};
