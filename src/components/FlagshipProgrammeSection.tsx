import React from 'react';
import { Calendar, Clock, BookOpen, ArrowRight, Check } from 'lucide-react';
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
      stageNum: 'STAGE 01',
      title: 'REFLECT',
      focus: 'Review experiences, recognise patterns, identify lessons and develop greater self-awareness.',
      takeaway: 'Honest personal & annual review',
    },
    {
      stageNum: 'STAGE 02',
      title: 'REBUILD',
      focus: 'Strengthen practical foundations—particularly financial well-being, budgeting, saving, debt management, financial goals and personal planning.',
      takeaway: 'Practical personal & financial foundations',
    },
    {
      stageNum: 'STAGE 03',
      title: 'RESTORE',
      focus: 'Focus on health, daily routines, intentional rest, sustainable habits and whole-person well-being.',
      takeaway: 'Sustainable daily routines & rhythms',
    },
    {
      stageNum: 'STAGE 04',
      title: 'REALIGN',
      focus: 'Bring insights together, clarify priorities, make intentional decisions and establish a practical 90-day continuity plan.',
      takeaway: 'Practical 90-day continuity roadmap',
    },
  ];

  const experienceElements = [
    'Guided reflection',
    'Practical learning',
    'Community conversations',
    'Individual exercises',
    'Community participation',
    'Grounded accountability',
  ];

  return (
    <section
      id="programme"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF6EE] border-t border-[#E2D9C8] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
              Flagship Guided Programme · Included in Annual Membership
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
              The 30-Day Reset
            </h2>
            <p className="text-[#54504B] text-base sm:text-lg leading-relaxed">
              Our flagship structured programme is a starting point for continued development—helping participants reflect on their lives, rebuild practical foundations, restore healthy patterns, and realign their direction.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0 bg-white p-4 sm:p-5 rounded-2xl border border-[#E2D9C8]">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#C96B4B] block">
                Annual Membership Entitlement
              </span>
              <span className="text-sm font-extrabold text-[#542F3A] font-display block">
                Included in KES 1,000 / year
              </span>
              <span className="text-[11px] text-[#54504B] block">
                Explore The Reset free first · Upgrade when ready
              </span>
            </div>
            <button
              onClick={onReserveClick}
              type="button"
              className="w-full sm:w-auto px-5 py-3 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs tracking-wide rounded-xl transition-all shadow-sm active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              Join The Reset — It&apos;s Free
            </button>
          </div>
        </div>

        {/* Visual + 4-Stage Methodology */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md group relative">
            <img
              src={programmeImg}
              alt="An African woman reflecting and writing in an open journal overlooking a natural landscape"
              className="w-full h-full object-cover min-h-[380px] max-h-[480px] transition-transform duration-700 group-hover:scale-[1.02]"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="text-[11px] uppercase tracking-wider text-[#E9BBA7] font-bold block mb-1">
                A Structured Starting Point
              </span>
              <p className="font-serif text-lg font-bold text-white drop-shadow-xs">
                &ldquo;Real growth is ongoing—this 30-day experience establishes calm foundations for what comes next.&rdquo;
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            {stages.map((stage) => (
              <div
                key={stage.stageNum}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2D9C8] hover:border-[#C96B4B]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C96B4B] font-display block">
                    {stage.stageNum}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#542F3A]">
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed max-w-lg">
                    {stage.focus}
                  </p>
                </div>

                <div className="sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2D9C8]">
                  <span className="text-[10px] uppercase font-bold text-[#7A756F] block">
                    Core Output
                  </span>
                  <span className="text-xs font-semibold text-[#542F3A]">{stage.takeaway}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Experience Combine Strip + Programme Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-[#E2D9C8]">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#542F3A] mb-4">
              How the Experience Combines Learning &amp; Practice
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {experienceElements.map((el) => (
                <div key={el} className="flex items-center gap-2 text-xs sm:text-sm text-[#54504B]">
                  <Check className="w-4 h-4 text-[#C96B4B] shrink-0" aria-hidden="true" />
                  <span>{el}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-3xl bg-[#542F3A] text-[#F7F2EA] border border-[#3E212A] flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#E9BBA7] block font-semibold">
                  Cohort Schedule
                </span>
                <span className="font-bold text-white flex items-center gap-1.5 mt-1">
                  <Calendar className="w-3.5 h-3.5 text-[#D8B985]" aria-hidden="true" />
                  <span>15 Nov 2026</span>
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#E9BBA7] block font-semibold">
                  Pace &amp; Rhythm
                </span>
                <span className="font-bold text-white flex items-center gap-1.5 mt-1">
                  <Clock className="w-3.5 h-3.5 text-[#D8B985]" aria-hidden="true" />
                  <span>30 Days · Daily</span>
                </span>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E9BBA7]/20 flex items-center justify-between gap-3">
              <span className="text-xs text-[#E9BBA7] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Workbook included in membership</span>
              </span>
              <a
                href="/programmes"
                onClick={(e) => handleNav('/programmes', e)}
                className="text-xs font-bold text-white hover:text-[#E9BBA7] inline-flex items-center gap-1 shrink-0"
              >
                <span>Programme Details</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
