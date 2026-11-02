import React from 'react';
import { Compass, Sparkles, Heart, Lightbulb, ArrowRight, ShieldCheck } from 'lucide-react';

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
      title: 'Growth is ongoing',
      description:
        'Personal development is not a seasonal chore or a rushed checklist of January resolutions. It is a lifelong, continuous rhythm shaped by choices, experiences, and relationships.',
      icon: Sparkles,
    },
    {
      title: 'You are not broken',
      description:
        'The Reset does not treat people as deficient individuals who need fixing. We reject shame-based marketing and create thoughtful spaces to explore, learn, connect, and thrive.',
      icon: Heart,
    },
    {
      title: 'Action with intention',
      description:
        'Wisdom without action is wishful thinking. We combine reflective clarity with practical 90-day frameworks, tangible life skills, and supportive accountability.',
      icon: Compass,
    },
  ];

  return (
    <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] border-t border-[#E2D9C8] scroll-mt-20">
      <div className="max-w-4xl mx-auto">
        {/* Section Kicker */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
            <Compass className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
            <span>Our Philosophy</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-6 leading-tight text-balance">
            A space for becoming.
          </h2>
          <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
            The Reset exists because the world does not need more shallow productivity hacks or performative wellness trends. We need spaces of genuine substance, human warmth, and grounded progress.
          </p>
        </div>

        {/* 3 Core Principles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 my-10">
          {principles.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#C96B4B]" />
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

        {/* Deep Merlot Quote Feature Block */}
        <div className="mt-10 p-8 sm:p-12 rounded-3xl bg-[#542F3A] text-[#F7F2EA] text-center relative overflow-hidden shadow-xl border border-[#3E212A]">
          <span className="text-xs uppercase tracking-[0.22em] text-[#E9BBA7] font-semibold block mb-3">
            Central Brand Belief
          </span>
          <blockquote className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F7F2EA] leading-tight mb-4">
            &ldquo;Don&apos;t start over. Start wiser.&rdquo;
          </blockquote>
          <p className="text-[#E9BBA7]/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal mb-6">
            Growth is not about erasing where you have been. It is about distilling lessons from the year you lived, clarifying what matters, and stepping forward with calm confidence.
          </p>
          <a
            href="/about"
            onClick={(e) => handleNav('/about', e)}
            className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-[#E9BBA7] uppercase tracking-wider transition-colors"
          >
            <span>Read More About Our Story &amp; Mission</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
