import React, { useEffect } from 'react';
import { Check, ArrowRight, Calendar, Clock, BookOpen, Compass } from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import programmeImg from '../assets/images/programme_african_reflection_journey_1793616420193.jpg';

interface ProgrammePageProps {
  onNavigateHome: () => void;
  onNavigateRegister: () => void;
  onNavigateCompanion: () => void;
  onNavigatePage: (path: string) => void;
}

export const ProgrammePage: React.FC<ProgrammePageProps> = ({
  onNavigateRegister,
  onNavigatePage,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'Programmes & The 30-Day Reset | The Reset',
      description:
        'Explore The Reset programmes including the flagship 30-Day Reset included in your KES 1,000 Annual Membership: Reflect, Rebuild, Restore, and Realign with a 90-day continuity plan.',
      canonicalUrl: 'https://thereset.co.ke/programmes',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Programmes', url: 'https://thereset.co.ke/programmes' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: 'The 30-Day Reset Flagship Programme',
        description:
          'A structured 30-day experience included in The Reset Annual Membership covering Reflect, Rebuild (financial well-being), Restore (health & routines), and Realign (90-day continuity).',
        provider: {
          '@type': 'Organization',
          name: 'The Reset',
          sameAs: 'https://thereset.co.ke',
        },
        offers: {
          '@type': 'Offer',
          price: '1000',
          priceCurrency: 'KES',
          availability: 'https://schema.org/InStock',
        },
      },
    });
  }, []);

  const stages = [
    {
      num: '01',
      name: 'REFLECT',
      focus: 'Review & Self-Awareness',
      directAnswer:
        'Review lived experiences honestly, recognise recurring patterns, identify hard-won lessons, and cultivate deeper self-awareness without self-judgment.',
      deliverables: [
        'Structured review of wins, challenges, and energy drains',
        'Examining habits, boundaries, and personal decision patterns',
        'Identifying what lessons to carry into the season ahead',
      ],
    },
    {
      num: '02',
      name: 'REBUILD',
      focus: 'Practical & Financial Foundations',
      directAnswer:
        'Strengthen practical foundations—with focused attention on financial well-being, budgeting, saving, debt management, financial goals, and personal planning.',
      deliverables: [
        'Clear personal budgeting and everyday cashflow mapping',
        'Structured debt management prioritization and emergency saving rhythm',
        'Setting realistic financial goals and personal planning systems',
      ],
    },
    {
      num: '03',
      name: 'RESTORE',
      focus: 'Health, Routines & Sustainable Habits',
      directAnswer:
        'Focus on physical and emotional health, grounding daily routines, restorative rest, sustainable habits, and whole-person well-being.',
      deliverables: [
        'Rebuilding realistic sleep, rest, and energy recovery rhythms',
        'Designing low-friction habits for movement and everyday nourishment',
        'Establishing sustainable self-care that holds up during busy weeks',
      ],
    },
    {
      num: '04',
      name: 'REALIGN',
      focus: 'Priorities & 90-Day Continuity Plan',
      directAnswer:
        'Bring insights together, clarify core priorities, make intentional decisions, and establish a practical 90-day continuity plan.',
      deliverables: [
        'Selecting 3–5 intentional priorities for the next 90 days',
        'Building a practical 90-day continuity plan with clear milestones',
        'Stepping into ongoing community accountability through MyReset',
      ],
    },
  ];

  const programmesDirectory = [
    {
      title: 'The 30-Day Reset (Flagship Programme)',
      tag: 'Included in Annual Membership',
      pillar: 'GROW · MOVE',
      schedule: 'Cohort starts 15 November 2026',
      duration: '30 Days + 90-Day Continuity Plan',
      access: 'Included when you become an Annual Member (KES 1,000 / year)',
      description:
        'Our flagship structured programme serving as a calm, practical starting point for continued personal development across Reflect, Rebuild, Restore, and Realign.',
      action: () => onNavigatePage('/membership#upgrade'),
      actionText: 'Become an Annual Member — KES 1,000/year',
      featured: true,
    },
    {
      title: 'The Reset Conversations — Identity Series',
      tag: 'Ongoing Dialogue Series',
      pillar: 'DISCOVER · CONNECT',
      schedule: 'Ongoing across seasons',
      duration: 'Live interactive discussions',
      access: 'Open to members & community',
      description:
        'Deep, unhurried dialogues including The Ship of Theseus series on personal identity, transitions, and continuity.',
      action: () => onNavigatePage('/conversations'),
      actionText: 'Explore Conversations',
      featured: false,
    },
    {
      title: 'Specialist Workshops & Learning Circles',
      tag: 'Practical Learning',
      pillar: 'GROW · CONNECT',
      schedule: 'Scheduled seasonally',
      duration: 'Topic-focused intensives',
      access: 'Eligible member rates for members',
      description:
        'Focused practical workshops on personal finance, habit design, reading discussions, and intentional living announced to members first.',
      action: () => onNavigatePage('/community'),
      actionText: 'View Community Spaces',
      featured: false,
    },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
          Programmes &amp; Experiences
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
          Structured experiences for ongoing personal development.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
          The Reset combines guided programmes, ongoing conversations, and specialist learning workshops—anchored around your annual membership rather than isolated one-off events.
        </p>
      </div>

      {/* Flagship Spotlight Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#542F3A] text-white shadow-xl mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B985] block">
              Flagship Guided Programme · Included in Annual Membership
            </span>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
              The 30-Day Reset
            </h2>

            <p className="font-serif text-[#E9BBA7] text-base sm:text-lg italic">
              A structured starting point for continued development.
            </p>

            <p className="text-[#F7F2EA]/90 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
              Designed to help participants reflect on their lives, rebuild practical financial and personal foundations, restore healthy patterns, and realign their direction—without promising overnight transformation in 30 days.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs text-[#E9BBA7]">
              <div>
                <span className="block font-bold text-white uppercase text-[11px]">Next Cohort</span>
                <span className="inline-flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  15 November 2026
                </span>
              </div>
              <div>
                <span className="block font-bold text-white uppercase text-[11px]">Access</span>
                <span className="inline-flex items-center gap-1 mt-0.5">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  Included in Membership
                </span>
              </div>
              <div>
                <span className="block font-bold text-white uppercase text-[11px]">Pace</span>
                <span className="inline-flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  Daily 15-min rhythm
                </span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={onNavigateRegister}
                className="w-full sm:w-auto px-7 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                Join The Reset — It&apos;s Free
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('/membership#upgrade')}
                className="w-full sm:w-auto px-6 py-3.5 text-center text-[#F7F2EA] hover:text-white text-xs sm:text-sm font-semibold tracking-wide border border-[#E9BBA7]/30 hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
              >
                Become an Annual Member — KES 1,000/year
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-white/20 shadow-md">
            <img
              src={programmeImg}
              alt="Participant journaling in an open outdoor setting"
              className="w-full h-full object-cover min-h-[300px] max-h-[380px]"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* Four-Stage Methodology */}
      <div id="stages" className="mb-16 scroll-mt-24">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] block mb-2 font-display">
            Methodology
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            The Four-Stage 30-Day Methodology
          </h2>
          <p className="text-xs sm:text-sm text-[#54504B] mt-1">
            Each stage combines guided reflection, practical learning, conversations, individual exercises, community participation, and accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stages.map((stage) => (
            <div
              key={stage.num}
              className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#E2D9C8]">
                  <span className="font-display text-xs font-extrabold text-[#C96B4B] tracking-wider">
                    STAGE {stage.num}
                  </span>
                  <span className="text-xs font-semibold text-[#54504B] font-serif italic">
                    {stage.focus}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[#542F3A] mb-2">
                  {stage.name}
                </h3>

                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-5">
                  {stage.directAnswer}
                </p>

                <div className="space-y-2 mb-4">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#292725] block">
                    Practical Focus
                  </span>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#54504B]">
                    {stage.deliverables.map((deliv) => (
                      <li key={deliv} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Membership & Programmes Directory */}
      <div className="mb-12">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] block mb-2 font-display">
            Across the Year
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            How Programmes Fit Within The Reset
          </h2>
          <p className="text-xs sm:text-sm text-[#54504B] mt-1">
            The 30-Day Reset is included in annual membership alongside ongoing conversations and seasonal workshops.
          </p>
        </div>

        <div className="space-y-4">
          {programmesDirectory.map((exp) => (
            <div
              key={exp.title}
              className={`p-6 rounded-3xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
                exp.featured
                  ? 'bg-white border-[#C96B4B]/40 shadow-sm'
                  : 'bg-[#F7F2EA] border-[#E2D9C8]'
              }`}
            >
              <div className="space-y-1.5 max-w-xl">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-[#C96B4B] uppercase tracking-wider text-[11px]">
                    {exp.tag}
                  </span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="text-[#54504B]">{exp.pillar}</span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="font-semibold text-[#542F3A]">{exp.schedule}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#542F3A]">
                  {exp.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  {exp.description}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-[#54504B]">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                    <strong>{exp.access}</strong>
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={exp.action}
                  className={`w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer inline-flex items-center justify-center gap-2 ${
                    exp.featured
                      ? 'bg-[#C96B4B] hover:bg-[#B05537] text-white shadow-sm'
                      : 'bg-[#542F3A] hover:bg-[#3E212A] text-white'
                  }`}
                >
                  <span>{exp.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
