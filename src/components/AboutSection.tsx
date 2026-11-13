import React from 'react';
import { Compass, Sparkles, Heart, ArrowRight } from 'lucide-react';

interface AboutSectionProps {
  onNavigatePage?: (path: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigatePage }) => {
  const handleNav = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (onNavigatePage) {
      onNavigatePage(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const principles = [
    {
      title: 'Personal growth as an ongoing practice',
      description:
        'Growth is not confined to a seasonal resolution or a single weekend seminar. We combine guided development experiences, practical learning, and accountability so progress continues year-round.',
      icon: Sparkles,
    },
    {
      title: 'Thoughtful substance over hype',
      description:
        'We are not a motivational speaking stage or generic wellness trend. We focus on honest reflection, practical financial and health foundations, and grounded intellectual and spiritual depth.',
      icon: Heart,
    },
    {
      title: 'Community, learning & intentional action',
      description:
        'Real momentum grows where insight meets companionship. Members reflect, learn from structured conversations and workshops, and build steady weekly habits.',
      icon: Compass,
    },
  ];

  return (
    <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] border-t border-[#E2D9C8] scroll-mt-20">
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
            About The Reset
          </p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-6 leading-tight text-balance">
            A space for becoming.
          </h2>
          <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
            The Reset is a personal growth and development community that creates opportunities for people to reflect, learn, develop, build meaningful connections and make intentional progress in their lives.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 my-10">
          {principles.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="p-6 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#C96B4B]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#542F3A] mb-2">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 p-8 sm:p-12 rounded-3xl bg-[#542F3A] text-[#F7F2EA] text-center shadow-xl border border-[#3E212A]">
          <span className="text-xs uppercase tracking-[0.22em] text-[#E9BBA7] font-semibold block mb-3">
            Your growth, in motion.
          </span>
          <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F7F2EA] leading-tight mb-4">
            &ldquo;Don&apos;t start over. Start wiser.&rdquo;
          </blockquote>
          <p className="text-[#E9BBA7]/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal mb-6">
            Before rushing into new goals, step into an environment built to help you reflect honestly, strengthen practical foundations, and keep moving with intention.
          </p>
          <a
            href="/about"
            onClick={(e) => handleNav('/about', e)}
            className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-[#E9BBA7] uppercase tracking-wider transition-colors"
          >
            <span>Read More About The Reset</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
