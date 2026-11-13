import React from 'react';
import { ArrowRight, Compass, Users, BookOpen, Target, Check } from 'lucide-react';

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
      title: 'Personal, Professional & Practical Development',
      tagline: 'Develop personally, professionally and practically.',
      description:
        'Growth requires both inner clarity and solid everyday foundations—from emotional steadiness and financial well-being to sustainable health and personal planning.',
      focusAreas: [
        'Financial well-being, budgeting, saving & debt clarity',
        'Health, daily rhythms, rest & sustainable habits',
        'Self-awareness and emotional groundedness',
        'Practical life skills for work and stewardship',
      ],
      linkText: 'Explore Growth Pillars',
      path: '/discover',
      accentText: 'text-[#542F3A]',
      cardBadge: 'border-[#542F3A]/20 bg-[#542F3A]/5',
      icon: Compass,
    },
    {
      code: 'DISCOVER',
      title: 'Identity, Purpose & New Perspectives',
      tagline: 'Explore identity, purpose, interests and new perspectives.',
      description:
        'Create room to examine thoughtful questions about who you are becoming through curated reading, dialogue series such as The Ship of Theseus, and practical exploration.',
      focusAreas: [
        'The Reset Conversations (Identity series & salons)',
        'Curated books, essays, and reflective digests in The Commons',
        'Structured workshops and interdisciplinary inquiry',
        'Examining calling, values, and life transitions',
      ],
      linkText: 'Explore Conversations & The Commons',
      path: '/conversations',
      accentText: 'text-[#C96B4B]',
      cardBadge: 'border-[#C96B4B]/20 bg-[#C96B4B]/5',
      icon: BookOpen,
    },
    {
      code: 'CONNECT',
      title: 'Relationships, Dialogue & Community',
      tagline: 'Build meaningful relationships, conversations and community.',
      description:
        'Personal growth endures in community. Connect with thoughtful peers in accountability circles, thematic communities, and unhurried conversations free from performance.',
      focusAreas: [
        'Small peer accountability circles and check-ins',
        'Topical communities around stewardship, work, and living',
        'Live community conversations and reading circles',
        'Constructive, human-centred encouragement',
      ],
      linkText: 'View Community Spaces',
      path: '/community',
      accentText: 'text-[#9A773F]',
      cardBadge: 'border-[#D8B985]/30 bg-[#D8B985]/15',
      icon: Users,
    },
    {
      code: 'MOVE',
      title: 'Intentional Action & Momentum',
      tagline: 'Translate reflection and learning into intentional action.',
      description:
        'Reflection matters when it shapes how we live. Turn insight into practical 90-day continuity plans, steady habits, and deliberate execution across seasons.',
      focusAreas: [
        'Structured 90-day continuity roadmaps',
        'MyReset personal workspace for clear next steps',
        'Weekly review rhythms for steady course correction',
        'Sustainable consistency over short-lived intensity',
      ],
      linkText: 'See Programmes & Action',
      path: '/programmes',
      accentText: 'text-[#542F3A]',
      cardBadge: 'border-[#542F3A]/20 bg-[#542F3A]/5',
      icon: Target,
    },
  ];

  return (
    <section
      id="pillars"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#ECE5D8]/50 border-t border-[#E2D9C8] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
            Our Community Framework
          </p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
            Four Pillars of Personal Growth
          </h2>
          <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
            We combine guided development experiences, practical learning, community engagement, and accountability so growth becomes an ongoing way of living.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.code}
                className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-[#E2D9C8]/60">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl ${pillar.cardBadge} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-4 h-4 ${pillar.accentText}`} aria-hidden="true" />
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

                  <div className="mb-6 space-y-2">
                    <p className="text-[11px] uppercase tracking-wider font-bold text-[#292725]">
                      Key Focus Areas
                    </p>
                    <ul className="space-y-2" role="list">
                      {pillar.focusAreas.map((area) => (
                        <li key={area} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#54504B]">
                          <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                          <span className="leading-snug">{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2D9C8]/60">
                  <a
                    href={pillar.path}
                    onClick={(e) => handleNav(pillar.path, e)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#542F3A] hover:text-[#C96B4B] transition-colors"
                  >
                    <span>{pillar.linkText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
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
