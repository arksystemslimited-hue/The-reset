import React from 'react';
import { Sparkles, ArrowRight, Compass, Users, BookOpen, Target, Check } from 'lucide-react';

interface FourPillarsSectionProps {
  onNavigatePage?: (path: string) => void;
}

export const FourPillarsSection: React.FC<FourPillarsSectionProps> = ({ onNavigatePage }) => {
  const handleNav = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (onNavigatePage) {
      onNavigatePage(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const pillars = [
    {
      code: 'GROW',
      title: 'Personal Development & Well-Being',
      tagline: 'Self-awareness, health, financial well-being, habits and life skills.',
      description:
        'Growth starts by understanding where you stand. Build an intentional relationship with personal finances, strengthen everyday physical and mental vitality, and cultivate habits that sustain you.',
      focusAreas: [
        'Personal finances & 90-day cash buffers',
        'Physical vitality, sleep & daily rhythms',
        'Stress management & emotional grounding',
        'Consistent life habits that endure',
      ],
      linkText: 'Explore Growth Resources',
      path: '/discover',
      accentBg: 'bg-[#542F3A]',
      accentText: 'text-[#542F3A]',
      cardBadge: 'border-[#542F3A]/20 bg-[#542F3A]/5',
      icon: Compass,
    },
    {
      code: 'DISCOVER',
      title: 'Learning & Creative Exploration',
      tagline: 'Books, workshops, conversations, creative interests and learning.',
      description:
        'Step outside your daily routine to explore new books, ideas, perspectives, and creative pursuits. Expand your curiosity through curated reading lists, community discussions, and experiential workshops.',
      focusAreas: [
        'Curated book digests & author perspectives',
        'Conversations that challenge conventional thinking',
        'Practical creative workshops & skill sessions',
        'The Commons digital resource library',
      ],
      linkText: 'Browse The Commons',
      path: '/insights',
      accentBg: 'bg-[#C96B4B]',
      accentText: 'text-[#C96B4B]',
      cardBadge: 'border-[#C96B4B]/20 bg-[#C96B4B]/5',
      icon: BookOpen,
    },
    {
      code: 'CONNECT',
      title: 'Relationships & Shared Circles',
      tagline: 'Communities, relationships, circles, shared experiences and accountability.',
      description:
        'You do not have to grow in isolation. Connect with peers who share your values in intimate accountability circles, topical communities, reading groups, and local gatherings.',
      focusAreas: [
        'Peer accountability circles & weekly check-ins',
        'Topic-based communities (Finance, Well-Being, Living)',
        'Virtual and local reading circles & watch parties',
        'Safe, thoughtful, non-performative dialogue',
      ],
      linkText: 'Find Your Circle',
      path: '/community',
      accentBg: 'bg-[#D8B985]',
      accentText: 'text-[#9A773F]',
      cardBadge: 'border-[#D8B985]/30 bg-[#D8B985]/10',
      icon: Users,
    },
    {
      code: 'MOVE',
      title: 'Intentional Action & Momentum',
      tagline: 'Goals, practical plans, personal projects, consistent habits and meaningful progress.',
      description:
        'Turn reflection and learning into tangible momentum. Craft realistic 90-day execution plans, work on meaningful personal projects, and celebrate small, compounding victories.',
      focusAreas: [
        'Actionable 90-day quarterly roadmaps',
        'Bite-sized daily next steps via My Reset',
        'Milestone tracking with zero shame or burnout',
        'Focusing on continuity over perfection',
      ],
      linkText: 'Start Your Plan',
      path: '/experiences',
      accentBg: 'bg-[#542F3A]',
      accentText: 'text-[#542F3A]',
      cardBadge: 'border-[#542F3A]/20 bg-[#542F3A]/5',
      icon: Target,
    },
  ];

  return (
    <section id="pillars" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#ECE5D8]/50 border-t border-[#E2D9C8] scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#C96B4B]" />
            <span>The Four Interconnected Pillars</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
            Four dimensions of meaningful growth.
          </h2>
          <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
            Growth is not a one-time event or a generic list of resolutions. It is an ongoing practice shaped by experiences, learning, relationships and decisions.
          </p>
        </div>

        {/* 2x2 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.code}
                className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between group"
              >
                <div>
                  {/* Pillar Label & Icon */}
                  <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-[#E2D9C8]/60">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl ${pillar.cardBadge} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-4 h-4 ${pillar.accentText}`} />
                      </div>
                      <span className={`font-display text-xs font-extrabold tracking-wider ${pillar.accentText}`}>
                        PILLAR · {pillar.code}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-[#542F3A] tracking-tight mb-2">
                    {pillar.title}
                  </h3>

                  <p className="font-serif text-sm text-[#C96B4B] italic mb-4">
                    {pillar.tagline}
                  </p>

                  <p className="text-[#54504B] text-sm sm:text-base leading-relaxed mb-6 font-normal">
                    {pillar.description}
                  </p>

                  {/* Focus Areas */}
                  <div className="mb-6 space-y-2">
                    <p className="text-[11px] uppercase tracking-wider font-bold text-[#292725]">
                      Key Focus Areas:
                    </p>
                    <ul className="space-y-2" role="list">
                      {pillar.focusAreas.map((area, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#54504B]">
                          <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="leading-snug">{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Action Link */}
                <div className="pt-4 border-t border-[#E2D9C8]/60">
                  <a
                    href={pillar.path}
                    onClick={(e) => handleNav(pillar.path, e)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#542F3A] hover:text-[#C96B4B] transition-colors"
                  >
                    <span>{pillar.linkText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
