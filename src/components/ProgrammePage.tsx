import React, { useEffect } from 'react';
import {
  Calendar,
  Clock,
  Compass,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Target,
  Sparkles,
  HelpCircle,
  FileText,
  CreditCard,
  ChevronRight,
  Coffee,
  Users,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import programmeImg from '../assets/images/programme_african_reflection_journey_1793616420193.jpg';

interface ProgrammePageProps {
  onNavigateHome: () => void;
  onNavigateRegister: () => void;
  onNavigateCompanion: () => void;
  onNavigatePage: (path: string) => void;
}

export const ProgrammePage: React.FC<ProgrammePageProps> = ({
  onNavigateHome,
  onNavigateRegister,
  onNavigateCompanion,
  onNavigatePage,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'Experiences & The 30-Day Reset Flagship | The Reset',
      description:
        'Explore The Reset experiences and our flagship guided 30-day journey starting 15 November 2026. Four stages: Reflect, Rebuild, Restore, and Realign with daily practices and a 90-day continuity framework.',
      canonicalUrl: 'https://thereset.co.ke/experiences',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Experiences', url: 'https://thereset.co.ke/experiences' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: 'The Reset 30-Day Guided Programme',
        description:
          'A structured 30-day year-end reflection and life realignment journey with 90-day continuity planning.',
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
      days: 'Days 1 to 7',
      focus: 'Truth Over Comfort',
      directAnswer:
        'Conduct an honest, non-judgmental evaluation of your past twelve months to extract hard-won lessons, celebrate wins, and release friction.',
      deliverables: [
        'Complete the 4-Quadrant Annual Review (Celebrated, Endured, Learned, Released)',
        'Identify recurring energy leaks, relationship boundaries, and missed assumptions',
        'Distinguish between outcomes you controlled versus external economic headwinds',
      ],
    },
    {
      num: '02',
      name: 'REBUILD',
      days: 'Days 8 to 15',
      focus: 'Identity & Keystone Habits',
      directAnswer:
        'Replace fragile motivation with low-friction behavioral loops that function effectively on high-stress days.',
      deliverables: [
        'Identify your single keystone morning and evening anchor habits',
        'Establish 2-minute emergency minimums for daily consistency',
        'Perform physical and digital environment audits to eliminate routine friction',
      ],
    },
    {
      num: '03',
      name: 'RESTORE',
      days: 'Days 16 to 22',
      focus: 'Financial & Physical Vitality',
      directAnswer:
        'Address the two primary sources of adult burnout: financial ambiguity and physical exhaustion.',
      deliverables: [
        'Organize your complete cashflow baseline and design a 3-month buffer plan',
        'Establish an intentional rest rhythm and circadian sleep window',
        'Replace extreme fitness or starvation cycles with sustainable daily movement',
      ],
    },
    {
      num: '04',
      name: 'REALIGN',
      days: 'Days 23 to 30',
      focus: '90-Day Continuity Architecture',
      directAnswer:
        'Translate reflections and habit shifts into an operational roadmap with clear accountability for Q1.',
      deliverables: [
        'Select your 3 non-negotiable quarterly focus priorities',
        'Establish weekly accountability cadence and emergency reset protocols',
        'Integrate into The Reset community circles for continuous progress',
      ],
    },
  ];

  const upcomingExperiences = [
    {
      title: 'The 30-Day Reset (Q4 Edition)',
      tag: 'Flagship Guided Experience',
      pillar: 'MOVE · GROW',
      date: 'Starts 15 Nov 2026',
      duration: '30 Days + 90-Day Plan',
      fee: 'KES 1,000',
      status: 'Enrolling Now',
      description: 'Our annual guided cohort to reflect on your year, rebuild finances and health, and design your Q1 roadmap.',
      action: onNavigateRegister,
      actionText: 'Reserve Your Spot',
      isFlagship: true,
    },
    {
      title: '90-Day Money Masterclass',
      tag: 'Interactive Workshop',
      pillar: 'GROW',
      date: 'Late November 2026',
      duration: 'Half-Day Intensive',
      fee: 'Community Included',
      status: 'Open to Members',
      description: 'Hands-on financial workshop on budgeting, debt snowballing, and building emergency cash buffers.',
      action: () => onNavigatePage('/community'),
      actionText: 'Join In Community',
      isFlagship: false,
    },
    {
      title: 'Quarterly Accountability Sprint',
      tag: 'Member Challenge',
      pillar: 'CONNECT',
      date: 'Starts January 2027',
      duration: '12 Weeks',
      fee: 'Member Exclusive',
      status: 'Upcoming',
      description: 'Weekly peer circle check-ins to execute your 90-day plan with kind, structured accountability.',
      action: () => onNavigatePage('/companion'),
      actionText: 'Explore in My Reset',
      isFlagship: false,
    },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header and Eyebrow */}
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>The Reset Experiences</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
          Guided experiences for deliberate living.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
          The Reset brings individuals together through structured programmes, workshops, reading circles, and guided sprints designed to help you make consistent, meaningful progress.
        </p>
      </div>

      {/* Flagship Spotlight Hero Box */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#542F3A] text-white shadow-xl mb-16 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9BBA7]/15 border border-[#E9BBA7]/30 text-xs font-semibold uppercase tracking-wider text-[#E9BBA7]">
              <span>Flagship Experience · Q4 Cohort</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
              The 30-Day Reset
            </h2>

            <p className="font-serif text-[#E9BBA7] text-base sm:text-lg italic">
              &ldquo;Make the last 30 days of the year count.&rdquo;
            </p>

            <p className="text-[#F7F2EA]/90 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
              Before you rush into another round of new year&apos;s resolutions, pause and understand the year you&apos;ve lived. 30 days of daily guided reflections, practical financial education, health habits, and an actionable 90-day roadmap.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs text-[#E9BBA7]">
              <div>
                <span className="block font-bold text-white uppercase text-[11px]">Start Date</span>
                <span>15 November 2026</span>
              </div>
              <div>
                <span className="block font-bold text-white uppercase text-[11px]">Investment</span>
                <span>KES 1,000 (Workbook incl.)</span>
              </div>
              <div>
                <span className="block font-bold text-white uppercase text-[11px]">Format</span>
                <span>Online / Daily 15 mins</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={onNavigateRegister}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                Reserve Your Spot (KES 1,000)
              </button>
              <a
                href="#stages"
                className="w-full sm:w-auto px-5 py-3.5 text-center text-[#F7F2EA] hover:text-white text-xs font-semibold tracking-wide border border-[#E9BBA7]/30 hover:bg-white/5 rounded-xl transition-colors"
              >
                View 4-Week Stages
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-white/20 shadow-md">
            <img
              src={programmeImg}
              alt="Participant journaling in a courtyard"
              className="w-full h-full object-cover min-h-[300px] max-h-[380px]"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* The 4-Week Progression Breakdown */}
      <div id="stages" className="mb-16 scroll-mt-24">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] block mb-2 font-display">
            The Syllabus
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            Four weekly stages of progress.
          </h2>
          <p className="text-xs sm:text-sm text-[#54504B] mt-1">
            Structured for busy adults: 15 minutes each morning or evening, designed to fit cleanly into your daily rhythm.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stages.map((stage) => (
            <div
              key={stage.num}
              className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#E2D9C8]">
                  <span className="font-display text-xs font-extrabold text-[#C96B4B] tracking-wider">
                    STAGE {stage.num} · {stage.days}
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
                    Core Outcomes:
                  </span>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#54504B]">
                    {stage.deliverables.map((deliv, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2D9C8] text-right">
                <span className="text-[11px] text-[#C96B4B] font-semibold">Stage {stage.num} of 4</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Directory of All Current & Upcoming Experiences */}
      <div className="mb-16">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] block mb-2 font-display">
            The Reset Calendar
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            Current &amp; upcoming experiences.
          </h2>
          <p className="text-xs sm:text-sm text-[#54504B] mt-1">
            Choose how you wish to participate: guided cohorts, practical workshops, or quarterly sprints.
          </p>
        </div>

        <div className="space-y-4">
          {upcomingExperiences.map((exp, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-3xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
                exp.isFlagship
                  ? 'bg-white border-[#C96B4B]/40 shadow-sm'
                  : 'bg-[#F7F2EA] border-[#E2D9C8]'
              }`}
            >
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#C96B4B] uppercase tracking-wider text-[11px]">
                    {exp.tag}
                  </span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="text-[#54504B]">{exp.pillar}</span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="font-semibold text-[#542F3A]">{exp.date}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#542F3A]">
                  {exp.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  {exp.description}
                </p>

                <div className="pt-1 flex items-center gap-4 text-xs text-[#54504B]">
                  <span>Duration: <strong>{exp.duration}</strong></span>
                  <span>Investment: <strong>{exp.fee}</strong></span>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={exp.action}
                  className={`w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    exp.isFlagship
                      ? 'bg-[#C96B4B] hover:bg-[#B05537] text-white shadow-sm'
                      : 'bg-[#542F3A] hover:bg-[#3E212A] text-white'
                  }`}
                >
                  {exp.actionText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
