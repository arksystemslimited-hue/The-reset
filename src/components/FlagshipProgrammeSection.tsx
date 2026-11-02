import React from 'react';
import { Calendar, Clock, BookOpen, ArrowRight, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import programmeImg from '../assets/images/programme_african_reflection_journey_1793616420193.jpg';

interface FlagshipProgrammeSectionProps {
  onReserveClick: () => void;
  onNavigatePage?: (path: string) => void;
}

export const FlagshipProgrammeSection: React.FC<FlagshipProgrammeSectionProps> = ({
  onReserveClick,
  onNavigatePage,
}) => {
  const handleNav = (path: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (onNavigatePage) {
      onNavigatePage(path);
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const stages = [
    {
      week: 'WEEK 1',
      title: 'REFLECT',
      days: 'Days 1–7',
      focus: 'Review your year, unpack experiences, wins, setbacks, and recurring patterns worth understanding.',
      takeaway: 'Honest year-in-review audit.',
    },
    {
      week: 'WEEK 2',
      title: 'REBUILD',
      days: 'Days 8–14',
      focus: 'Practical financial well-being: budgeting, emergency cash buffers, debt prioritization, and realistic money habits.',
      takeaway: 'Personal 90-day cashflow framework.',
    },
    {
      week: 'WEEK 3',
      title: 'RESTORE',
      days: 'Days 15–21',
      focus: 'Health and daily vitality: sustainable sleep, everyday nutrition, stress reduction, and self-care rhythms.',
      takeaway: 'Achievable daily wellbeing routine.',
    },
    {
      week: 'WEEK 4',
      title: 'REALIGN',
      days: 'Days 22–30',
      focus: 'Synthesize reflections, select 3–5 core priorities, and lock in an actionable 90-day roadmap with accountability.',
      takeaway: 'Actionable 90-day plan for Q1.',
    },
  ];

  return (
    <section id="programme" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2D9C8]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#C96B4B]" />
              <span>Flagship Guided Programme</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
              The 30-Day Reset
            </h2>
            <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
              Make the last 30 days of the year count. A guided 30-day experience to reflect on your year, gain clarity, realign priorities, and prepare for the year ahead with an intentional 90-day roadmap.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            <div className="text-left md:text-right">
              <span className="text-xs text-[#54504B] block">Cohort Investment</span>
              <span className="text-2xl font-extrabold text-[#542F3A] font-display">KES 1,000</span>
              <span className="text-[11px] text-[#C96B4B] block font-medium">Includes participant workbook</span>
            </div>
            <button
              onClick={onReserveClick}
              type="button"
              className="px-6 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-[0.98] cursor-pointer"
            >
              Reserve Spot
            </button>
          </div>
        </div>

        {/* Feature Split: Visual Storytelling & Stage Sequence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-14">
          {/* Left Column: Authentic Photography */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md group relative">
            <img
              src={programmeImg}
              alt="An African woman reflecting and writing in an open journal overlooking a natural landscape"
              className="w-full h-full object-cover min-h-[380px] max-h-[460px] transition-transform duration-700 group-hover:scale-[1.02]"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="text-[11px] uppercase tracking-wider text-[#E9BBA7] font-bold block mb-1">
                Guided Continuity
              </span>
              <p className="font-serif text-lg font-bold text-white drop-shadow-xs">
                &ldquo;Before you rush into another year of resolutions, understand the year you lived.&rdquo;
              </p>
            </div>
          </div>

          {/* Right Column: 4-Week Progression Sequence */}
          <div className="lg:col-span-7 space-y-3.5">
            {stages.map((stage, idx) => (
              <div
                key={stage.week}
                className="p-4 sm:p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] hover:border-[#C96B4B]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C96B4B] font-display">
                      {stage.week}
                    </span>
                    <span className="text-[#E2D9C8]">·</span>
                    <span className="text-xs font-semibold text-[#54504B]">
                      {stage.days}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#542F3A]">
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed max-w-lg">
                    {stage.focus}
                  </p>
                </div>

                <div className="sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2D9C8]">
                  <span className="text-[10px] uppercase font-bold text-[#54504B] block">Deliverable</span>
                  <span className="text-xs font-semibold text-[#542F3A]">{stage.takeaway}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Programme Logistics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 rounded-3xl bg-[#ECE5D8]/40 border border-[#E2D9C8]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-[#C96B4B]" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#54504B] block">Starts</span>
              <span className="text-sm font-extrabold text-[#542F3A]">15 November 2026</span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-[#C96B4B]" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#54504B] block">Duration</span>
              <span className="text-sm font-extrabold text-[#542F3A]">30 Days Daily Rhythm</span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-[#C96B4B]" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#54504B] block">Participant Material</span>
              <span className="text-sm font-extrabold text-[#542F3A]">Guided Workbook Included</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
