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
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';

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
      title: 'The 30-Day Guided Programme & 90-Day Continuity Plan | The Reset',
      description:
        'Explore The Reset guided 30-day experience starting 15 November 2026. Follow the 4 stages: Reflect, Rebuild, Restore, and Realign with daily 15-minute practices and a 90-day continuity framework.',
      canonicalUrl: 'https://thereset.co.ke/programme',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Programme', url: 'https://thereset.co.ke/programme' },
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
        'Stage 1 focuses on conducting an honest, non-judgmental evaluation of your past twelve months to extract hard-won lessons and release guilt.',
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
        'Stage 2 replaces fragile motivation with low-friction behavioral loops that function effectively on high-stress days.',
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
        'Stage 3 addresses the two primary sources of adult burnout: financial ambiguity and physical exhaustion.',
      deliverables: [
        'Organize your complete cash-flow baseline and design a 3-month buffer plan',
        'Establish an intentional rest rhythm and circadian sleep window',
        'Replace extreme fitness or starvation cycles with sustainable daily movement',
      ],
    },
    {
      num: '04',
      name: 'REALIGN',
      days: 'Days 23 to 30',
      focus: 'The 90-Day Continuity Blueprint',
      directAnswer:
        'Stage 4 translates the previous three weeks into an actionable 90-day continuity plan with clear monthly checkpoints.',
      deliverables: [
        'Define no more than three anchor priorities for the upcoming quarter',
        'Set up Day 30, Day 60, and Day 90 milestone checkpoints',
        'Establish weekly review protocols and accountability partner check-ins',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#151817]">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <ol className="flex items-center gap-2 text-xs text-stone-500 font-medium">
          <li>
            <button
              onClick={onNavigateHome}
              type="button"
              className="hover:text-[#193B2B] transition-colors cursor-pointer"
            >
              Home
            </button>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          </li>
          <li aria-current="page" className="text-stone-900 font-semibold">
            Programme
          </li>
        </ol>
      </nav>

      {/* Hero / Header Section */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12 sm:pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFCCB] border border-[#A3E635]/60 mb-5">
          <span className="w-2 h-2 rounded-full bg-[#193B2B] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#193B2B]">
            Structured 30-Day Experience &amp; 90-Day Continuity
          </span>
        </div>

        {/* Primary H1 */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#151817] leading-[1.15] max-w-4xl mx-auto mb-6 text-balance">
          The Reset 30-Day Guided Programme &amp; 90-Day Continuity Plan
        </h1>

        {/* Direct Answer Summary for AEO */}
        <div className="p-5 sm:p-7 rounded-3xl bg-white border border-stone-200/90 shadow-sm text-left max-w-3xl mx-auto mb-10">
          <p className="text-xs uppercase font-bold tracking-wider text-[#193B2B] mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A3E635]" />
            <span>Direct Answer — Quick Overview</span>
          </p>
          <p className="text-sm sm:text-base text-stone-800 leading-relaxed font-normal">
            <strong>The Reset Guided Programme</strong> is an intensive 30-day virtual experience starting{' '}
            <strong>15 November 2026</strong> designed to help participants reflect on their year, eliminate
            friction, and enter 2027 with absolute clarity. It requires <strong>15–20 minutes daily</strong>,
            combines a structured digital workbook with live virtual circles, and culminates in a tangible{' '}
            <strong>90-day personal continuity plan</strong> covering personal growth, physical vitality, and
            financial well-being.
          </p>
        </div>

        {/* Quick Fact Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto text-left">
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs">
            <Calendar className="w-4 h-4 text-[#193B2B] mb-1.5" />
            <p className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Cohort Start Date</p>
            <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">15 Nov 2026</p>
            <p className="text-[11px] text-stone-500">Runs through 15 Dec</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs">
            <Clock className="w-4 h-4 text-[#193B2B] mb-1.5" />
            <p className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Daily Commitment</p>
            <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">15–20 Mins</p>
            <p className="text-[11px] text-stone-500">Self-paced daily prompts</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs">
            <CreditCard className="w-4 h-4 text-[#193B2B] mb-1.5" />
            <p className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Total Investment</p>
            <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">KSh 1,000</p>
            <p className="text-[11px] text-stone-500">Includes full workbook</p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-[#193B2B] mb-1.5" />
            <p className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Delivery Format</p>
            <p className="text-sm sm:text-base font-bold text-stone-900 mt-0.5">Online &amp; Virtual</p>
            <p className="text-[11px] text-stone-500">Access from anywhere</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-16">
        {/* Section 1: The Four Stages */}
        <section aria-labelledby="stages-heading">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase font-bold tracking-widest text-[#193B2B] bg-[#ECFCCB] px-3 py-1 rounded-full">
              Curriculum Breakdown
            </span>
            <h2 id="stages-heading" className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#151817] mt-3">
              The Four Progressive Stages
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-2 font-normal">
              Each stage builds logically on the preceding week, transitioning from retrospective honesty to
              concrete forward momentum.
            </p>
          </div>

          <div className="space-y-6">
            {stages.map((stage) => (
              <article
                key={stage.num}
                className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-sm transition-all hover:border-[#193B2B]/40"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#193B2B] text-[#ECFCCB]">
                      STAGE {stage.num}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#151817]">
                      {stage.name} <span className="font-normal text-stone-400">· {stage.focus}</span>
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-[#193B2B] bg-[#FAF9F6] border border-stone-200 px-3 py-1 rounded-full self-start sm:self-auto">
                    {stage.days}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed mb-5 font-medium">
                  {stage.directAnswer}
                </p>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
                    Tangible Outcomes &amp; Deliverables:
                  </h4>
                  <ul className="space-y-2">
                    {stage.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-600">
                        <CheckCircle2 className="w-4 h-4 text-[#193B2B] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 2: What You Receive */}
        <section aria-labelledby="deliverables-heading" className="p-8 sm:p-10 rounded-3xl bg-white border border-stone-200/90 shadow-sm">
          <div className="max-w-3xl">
            <span className="text-xs uppercase font-bold tracking-widest text-[#193B2B] bg-[#ECFCCB] px-3 py-1 rounded-full">
              Included Resources
            </span>
            <h2 id="deliverables-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#151817] mt-3 mb-4">
              Everything Included in Your Enrollment
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mb-6 font-normal">
              Your one-time investment of KSh 1,000 gives you full access to both the structured 30-day experience
              and the ongoing digital platform:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
                <FileText className="w-5 h-5 text-[#193B2B] mb-2" />
                <h3 className="font-bold text-sm text-stone-900">The Reset Digital Workbook</h3>
                <p className="text-xs text-stone-600 mt-1">
                  Comprehensive 48-page fillable workbook with prompts, templates, audit worksheets, and 90-day tracking sheets.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
                <Target className="w-5 h-5 text-[#193B2B] mb-2" />
                <h3 className="font-bold text-sm text-stone-900">My Reset Digital Workspace</h3>
                <p className="text-xs text-stone-600 mt-1">
                  Private dashboard for single-action daily focus, micro-step recovery protocols, and weekly progress reviews.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
                <Compass className="w-5 h-5 text-[#193B2B] mb-2" />
                <h3 className="font-bold text-sm text-stone-900">Weekly Live Alignment Circles</h3>
                <p className="text-xs text-stone-600 mt-1">
                  Virtual cohort sessions to process weekly breakthroughs, overcome resistance, and calibrate next steps with peers.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
                <BookOpen className="w-5 h-5 text-[#193B2B] mb-2" />
                <h3 className="font-bold text-sm text-stone-900">The Commons Resource Library</h3>
                <p className="text-xs text-stone-600 mt-1">
                  Curated book summaries, video talks, and guided frameworks on financial psychology, habit design, and nervous system rest.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Registration & Payment Instructions */}
        <section aria-labelledby="payment-heading" className="p-8 sm:p-10 rounded-3xl bg-[#193B2B] text-white">
          <div className="max-w-3xl">
            <span className="text-xs uppercase font-bold tracking-widest text-[#A3E635] bg-[#244B36] px-3 py-1 rounded-full">
              Registration &amp; Confirmation
            </span>
            <h2 id="payment-heading" className="font-display text-2xl sm:text-3xl font-bold mt-3 mb-3">
              How to Confirm Your Spot via M-Pesa
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 mb-6 font-normal">
              Follow these simple steps to reserve your participant slot and receive your preparation materials:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-stone-900">
              <div className="p-4 rounded-2xl bg-white">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Step 1</p>
                <p className="font-bold text-sm sm:text-base mt-1">Complete Online Form</p>
                <p className="text-xs text-stone-600 mt-1">Enter your full name, email address, and WhatsApp contact number.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Step 2</p>
                <p className="font-bold text-sm sm:text-base mt-1">M-Pesa Payment</p>
                <p className="text-xs text-stone-600 mt-1 font-mono">
                  Paybill: <strong>542542</strong><br />
                  Account: <strong>02407742106150</strong><br />
                  Amount: <strong>KSh 1,000</strong>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Step 3</p>
                <p className="font-bold text-sm sm:text-base mt-1">Instant Confirmation</p>
                <p className="text-xs text-stone-600 mt-1">Receive your confirmation email, participant dashboard access, and workbook download.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={onNavigateRegister}
                type="button"
                className="w-full sm:w-auto px-8 py-3.5 bg-[#A3E635] hover:bg-[#b5f545] text-[#193B2B] font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                Reserve Your Spot Now
              </button>
              <button
                onClick={onNavigateCompanion}
                type="button"
                className="w-full sm:w-auto px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-colors cursor-pointer border border-white/20"
              >
                Access My Reset Space
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
