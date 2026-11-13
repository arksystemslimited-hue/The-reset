import React, { useState } from 'react';
import {
  Compass,
  BookOpen,
  Users,
  Target,
  ArrowRight,
  Sparkles,
  Layers,
  Calendar,
  Check,
  Coffee,
  Heart,
  TrendingUp,
} from 'lucide-react';
import { INSIGHTS_ARTICLES } from '../data/insightsData';
import heroImg from '../assets/images/hero_african_circle_gathering_1793616419589.jpg';
import commonsImg from '../assets/images/commons_african_learning_space_1793616420580.jpg';

interface DiscoverPageProps {
  onNavigateHome: () => void;
  onNavigatePage: (path: string) => void;
  onReserveClick: () => void;
}

type PillarFilter = 'all' | 'grow' | 'discover' | 'connect' | 'move';

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  onNavigateHome,
  onNavigatePage,
  onReserveClick,
}) => {
  const [activePillar, setActivePillar] = useState<PillarFilter>('all');

  const pathways = [
    {
      id: 'path-1',
      pillar: 'grow',
      pillarLabel: 'GROW',
      title: 'Financial Wellbeing & Cashflow Clarity',
      tagline: 'Personal finance without guilt or unrealistic austerity.',
      description:
        'Practical approaches to budgeting, setting up emergency reserves, prioritizing debt, and constructing a realistic 90-day money plan that matches your current income reality.',
      type: 'Guide & Workshop',
      actionLabel: 'Read Financial Guide',
      path: '/insights/financial-wellbeing-practical-budgeting-and-90-day-money-plan',
      icon: TrendingUp,
      accentBg: 'bg-[#542F3A]',
      accentText: 'text-[#542F3A]',
    },
    {
      id: 'path-2',
      pillar: 'discover',
      pillarLabel: 'DISCOVER',
      title: 'The Art of Annual Reflection',
      tagline: 'Understanding the year you lived so you can start wiser.',
      description:
        'A non-judgmental, structured framework for examining your experiences, discovering recurring patterns, and extracting hard-won lessons before jumping into new resolutions.',
      type: 'Editorial Essay',
      actionLabel: 'Read Reflection Guide',
      path: '/insights/reflecting-on-your-year-and-learning-from-experience',
      icon: BookOpen,
      accentBg: 'bg-[#C96B4B]',
      accentText: 'text-[#C96B4B]',
    },
    {
      id: 'path-3',
      pillar: 'connect',
      pillarLabel: 'CONNECT',
      title: 'Intentional Living & Reading Circles',
      tagline: 'Small groups of adults learning and growing together.',
      description:
        'Join peer-led reading circles, topic groups, and weekly accountability check-ins. Grow in community rather than isolated self-discipline.',
      type: 'Community Circle',
      actionLabel: 'Explore Communities',
      path: '/community',
      icon: Users,
      accentBg: 'bg-[#D8B985]',
      accentText: 'text-[#9A773F]',
    },
    {
      id: 'path-4',
      pillar: 'move',
      pillarLabel: 'MOVE',
      title: 'The 30-Day Reset Flagship Experience',
      tagline: 'Starts 15 November 2026 · Guided 30 days + 90-day roadmap.',
      description:
        'Our annual signature cohort: 4 weeks of structured daily reflection prompts, participant workbook audits, and building an actionable 90-day plan for the year ahead.',
      type: 'Flagship Guided Experience',
      actionLabel: 'View Programme Details',
      path: '/experiences',
      icon: Target,
      accentBg: 'bg-[#542F3A]',
      accentText: 'text-[#542F3A]',
    },
    {
      id: 'path-5',
      pillar: 'grow',
      pillarLabel: 'GROW',
      title: 'Daily Vitality & Sustainable Health Habits',
      tagline: 'Sleep, nutrition, movement, and stress management.',
      description:
        'Practical wellbeing routines designed to support your everyday energy without demanding perfection or disruptive lifestyle overhauls.',
      type: 'Resource Guide',
      actionLabel: 'Explore Health Guide',
      path: '/insights/sustainable-habits-and-daily-vitality-for-busy-adults',
      icon: Heart,
      accentBg: 'bg-[#542F3A]',
      accentText: 'text-[#542F3A]',
    },
    {
      id: 'path-6',
      pillar: 'discover',
      pillarLabel: 'DISCOVER',
      title: 'The Commons Curated Library',
      tagline: 'Book digests, podcasts, documentaries & planning canvases.',
      description:
        'Browse our open community collection of curated reading digests, thought-provoking author perspectives, and digital operating templates.',
      type: 'Curated Collection',
      actionLabel: 'Browse The Commons',
      path: '/insights',
      icon: BookOpen,
      accentBg: 'bg-[#C96B4B]',
      accentText: 'text-[#C96B4B]',
    },
  ];

  const filtered = pathways.filter(
    (p) => activePillar === 'all' || p.pillar === activePillar
  );

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <Compass className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>Discover The Reset</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
          Explore pathways to meaningful growth.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
          Personal growth is multidimensional. Explore curated entry points across our four core pillars: Grow, Discover, Connect, and Move.
        </p>
      </div>

      {/* Interactive Segmented Filter Controls (§1.A Allowed Functional Button Controls) */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#ECE5D8] max-w-fit mb-10 border border-[#E2D9C8] overflow-x-auto">
        {[
          { id: 'all', label: 'All Pathways' },
          { id: 'grow', label: 'Grow' },
          { id: 'discover', label: 'Discover' },
          { id: 'connect', label: 'Connect' },
          { id: 'move', label: 'Move' },
        ].map((tab) => {
          const isActive = activePillar === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivePillar(tab.id as PillarFilter)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-white text-[#542F3A] shadow-xs font-bold'
                  : 'text-[#54504B] hover:text-[#542F3A]'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Pathways Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {filtered.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="p-6 rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#C96B4B]/50 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between group"
            >
              <div>
                {/* Unboxed Metadata */}
                <div className="flex items-center justify-between gap-2 text-xs mb-3">
                  <span className={`font-display font-extrabold uppercase tracking-wider text-[11px] ${item.accentText}`}>
                    {item.pillarLabel}
                  </span>
                  <span className="text-[#54504B] text-[11px]">{item.type}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#542F3A] group-hover:text-[#C96B4B] transition-colors mb-2">
                  {item.title}
                </h3>

                <p className="font-serif text-xs text-[#C96B4B] italic mb-3">
                  {item.tagline}
                </p>

                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-6 font-normal">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2D9C8]/60">
                <button
                  type="button"
                  onClick={() => onNavigatePage(item.path)}
                  className="w-full py-2.5 px-4 bg-[#F7F2EA] hover:bg-[#542F3A] hover:text-white text-[#542F3A] font-semibold text-xs tracking-wide rounded-xl transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Featured Callout Banner: Flagship Connection */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[#542F3A] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="max-w-xl">
          <span className="text-xs uppercase tracking-[0.2em] text-[#E9BBA7] font-semibold block mb-2">
            Flagship Cohort
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Start with The Reset, then step into The 30-Day Reset.
          </h2>
          <p className="text-[#E9BBA7]/90 text-sm leading-relaxed">
            Begin experiencing The Reset community for free. When you are ready for the guided 30-day experience starting 15 November 2026, you can voluntarily upgrade to Annual Membership (KES 1,000/year).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={onReserveClick}
            className="w-full sm:w-auto px-7 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
          >
            Join The Reset — It&apos;s Free
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('/membership#upgrade')}
            className="w-full sm:w-auto px-5 py-3.5 bg-transparent hover:bg-white/10 text-[#F7F2EA] border border-[#E9BBA7]/40 font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            Annual Membership
          </button>
        </div>
      </div>
    </div>
  );
};
