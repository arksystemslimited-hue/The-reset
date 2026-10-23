import React, { useEffect } from 'react';
import {
  Users,
  Calendar,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Heart,
  MessageSquare,
  Lock,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';

interface CommunityPageProps {
  onNavigateHome: () => void;
  onNavigateCompanion: () => void;
  onNavigateRegister: () => void;
  onNavigatePage: (path: string) => void;
}

export const CommunityPage: React.FC<CommunityPageProps> = ({
  onNavigateHome,
  onNavigateCompanion,
  onNavigateRegister,
  onNavigatePage,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'Community & Accountability Circles | The Reset',
      description:
        'Discover interest-based circles, monthly alignment gatherings, and peer accountability partnerships designed to sustain personal growth, habit change, and authentic dialogue.',
      canonicalUrl: 'https://thereset.co.ke/community',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Community', url: 'https://thereset.co.ke/community' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'The Reset Community & Accountability Circles',
        description:
          'Explaining the role of community, interest circles, and peer accountability in sustainable personal growth.',
        publisher: {
          '@type': 'Organization',
          name: 'The Reset',
          url: 'https://thereset.co.ke',
        },
      },
    });
  }, []);

  const circleTypes = [
    {
      title: 'Founders & Solopreneurs Circle',
      desc: 'Navigating business milestones, cash flow stability, and avoiding founder isolation without sacrificing personal health.',
      members: '8 active circles',
    },
    {
      title: 'Financial Reset & Wealth Building',
      desc: 'Transparent conversations on debt elimination, emergency buffers, intentional spending, and long-term asset allocation.',
      members: '12 active circles',
    },
    {
      title: 'Health, Vitality & Morning Clarity',
      desc: 'Daily walking streaks, restorative sleep routines, and nervous system regulation with supportive check-in partners.',
      members: '15 active circles',
    },
    {
      title: 'Creative Craft & Deep Work',
      desc: 'Writing, designing, and building high-focus projects with distraction audits and structured sprint reviews.',
      members: '6 active circles',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#151817]">
      {/* Breadcrumbs */}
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
            Community
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12 sm:pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFCCB] border border-[#A3E635]/60 mb-5">
          <span className="w-2 h-2 rounded-full bg-[#193B2B] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#193B2B]">
            Authentic Connection · Shared Momentum
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#151817] leading-[1.15] max-w-4xl mx-auto mb-6 text-balance">
          The Reset Community &amp; Accountability Circles
        </h1>

        {/* Direct Answer Summary for AEO */}
        <div className="p-5 sm:p-7 rounded-3xl bg-white border border-stone-200/90 shadow-sm text-left max-w-3xl mx-auto mb-10">
          <p className="text-xs uppercase font-bold tracking-wider text-[#193B2B] mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A3E635]" />
            <span>Direct Answer — How The Community Operates</span>
          </p>
          <p className="text-sm sm:text-base text-stone-800 leading-relaxed font-normal">
            <strong>The Reset Community</strong> is a peer-driven ecosystem designed to eliminate isolation in
            personal growth. It brings participants into small, high-trust <strong>accountability circles of 4–8
            people</strong>, monthly cohort gatherings, and shared discussions in The Commons. Unlike public social
            media, participation is strictly private, zero-ad, and founded on non-judgmental encouragement rather
            than forced performance.
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-16">
        {/* Section 1: The Three Pillars of The Reset Community */}
        <section aria-labelledby="pillars-heading" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#ECFCCB] text-[#193B2B] flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-stone-900 mb-2">Accountability Circles</h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Intimate circles of 4 to 8 participants who meet virtually once a week to review their chosen
                Next Steps, solve roadblocks, and maintain momentum.
              </p>
            </div>
            <p className="text-[11px] font-semibold text-[#193B2B] mt-4 pt-3 border-t border-stone-100">
              High-trust · Safe environment
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#ECFCCB] text-[#193B2B] flex items-center justify-center mb-4">
                <Calendar className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-stone-900 mb-2">Monthly Gatherings</h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Cohort-wide virtual and in-person social events to celebrate stage completions, hear guest
                facilitator talks, and forge lifelong friendships.
              </p>
            </div>
            <p className="text-[11px] font-semibold text-[#193B2B] mt-4 pt-3 border-t border-stone-100">
              Interactive · No passive webinars
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-stone-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#ECFCCB] text-[#193B2B] flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-stone-900 mb-2">The Commons</h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                A shared digital space for exchanging book recommendations, podcast highlights, and practical
                reflections on everyday challenges.
              </p>
            </div>
            <p className="text-[11px] font-semibold text-[#193B2B] mt-4 pt-3 border-t border-stone-100">
              Curated ideas · No clickbait
            </p>
          </div>
        </section>

        {/* Section 2: Interest-Based Circles */}
        <section aria-labelledby="circles-heading" className="p-8 sm:p-10 rounded-3xl bg-white border border-stone-200/90 shadow-sm">
          <div className="max-w-3xl mb-8">
            <span className="text-xs uppercase font-bold tracking-widest text-[#193B2B] bg-[#ECFCCB] px-3 py-1 rounded-full">
              Find Your People
            </span>
            <h2 id="circles-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#151817] mt-3 mb-3">
              Interest-Based Circles Currently Active
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 font-normal">
              When you join The Reset, you can join existing circles or propose a new circle focused on your
              specific lifestyle, career stage, or regional hub.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {circleTypes.map((circle, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sm sm:text-base text-stone-900">{circle.title}</h3>
                  <span className="text-[10px] font-semibold text-[#193B2B] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {circle.members}
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">{circle.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-stone-100">
            <button
              onClick={onNavigateCompanion}
              type="button"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white font-semibold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-sm active:scale-[0.98] cursor-pointer"
            >
              Explore Communities in My Reset
            </button>
            <p className="text-xs text-stone-500">
              Free members can discover and request circle pairings immediately.
            </p>
          </div>
        </section>

        {/* Section 3: Safe Space & Psychological Privacy */}
        <section aria-labelledby="safety-heading" className="p-8 sm:p-10 rounded-3xl bg-[#FAF8F5] border border-stone-200">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-white border border-stone-200 text-[#193B2B] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 id="safety-heading" className="font-display text-xl sm:text-2xl font-bold text-[#151817] mb-2">
                Our Community Ground Rules: Psychological Safety First
              </h2>
              <div className="space-y-2 text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                <p>
                  1. <strong>Confidentiality is Absolute:</strong> What is shared in an accountability circle stays
                  in that circle. No recording or external sharing is permitted.
                </p>
                <p>
                  2. <strong>Zero Toxic Positivity:</strong> It is okay to be stuck, tired, or grieving. Circles are
                  spaces for honest humanity, not performative cheerleading.
                </p>
                <p>
                  3. <strong>Optional Participation:</strong> You control what you share. You are never forced to
                  disclose private financial figures or intimate family details.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
