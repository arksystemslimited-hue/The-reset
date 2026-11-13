import React from 'react';
import {
  Compass,
  PenTool,
  CalendarRange,
  Layers,
  CheckSquare,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

interface MyResetSectionProps {
  onOpenMyReset: () => void;
  onBecomeMember: () => void;
}

export const MyResetSection: React.FC<MyResetSectionProps> = ({
  onOpenMyReset,
  onBecomeMember,
}) => {
  const capabilities = [
    {
      step: '01',
      label: 'Reflect',
      detail: 'Structured prompts and private journaling to examine experiences, lessons, and habits without judgment.',
      status: 'Available in workspace',
      icon: PenTool,
    },
    {
      step: '02',
      label: 'Plan',
      detail: 'Clarify personal focus priorities and translate reflections into a grounded 90-day rhythm.',
      status: 'Available in workspace',
      icon: CalendarRange,
    },
    {
      step: '03',
      label: 'Build',
      detail: 'Organise daily next steps, financial check-ins, and sustainable personal practices at a realistic pace.',
      status: 'Expanding for members',
      icon: Layers,
    },
    {
      step: '04',
      label: 'Review',
      detail: 'Gentle weekly reflection check-ins to notice what is working, recalibrate priorities, and adjust friction.',
      status: 'Available in workspace',
      icon: CheckSquare,
    },
    {
      step: '05',
      label: 'Continue',
      detail: 'Carry insights forward across seasons so growth remains a continuous practice rather than a short sprint.',
      status: 'Ongoing roadmap',
      icon: RefreshCw,
    },
  ];

  return (
    <section
      id="myreset"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] border-t border-[#E2D9C8] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
                MyReset Digital Environment
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#542F3A] tracking-tight leading-[1.12] text-balance mb-4">
                A quiet digital home for reflection, planning, and follow-through.
              </h2>
              <p className="text-[#54504B] text-base leading-relaxed">
                MyReset is The Reset&apos;s digital personal development environment. Begin with introductory access for free, and unlock deeper continuity tools and programme rhythms with Annual Membership.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-[#E2D9C8] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#542F3A] text-[#E9BBA7] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-display font-bold text-sm text-[#542F3A] block">
                    Introductory Access Free · Member Continuity Benefits
                  </span>
                  <span className="text-xs text-[#54504B]">
                    Core workspace live today · Evolves with you
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                Participants can explore MyReset today for personal next-step tracking, weekly reviews, wellbeing check-ins, and circle participation before choosing Annual Membership.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenMyReset}
                className="px-7 py-3.5 bg-[#542F3A] hover:bg-[#3E212A] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer min-h-[46px]"
              >
                <span>Open MyReset Workspace</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBecomeMember}
                className="px-6 py-3.5 bg-white hover:bg-[#FAEDE7] text-[#542F3A] border border-[#E2D9C8] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all duration-200 cursor-pointer min-h-[46px]"
              >
                Join The Reset — It&apos;s Free
              </button>
            </div>
          </div>

          {/* Right Rhythm Breakdown: Reflect, Plan, Build, Review, Continue */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E2D9C8] pb-4 mb-5">
                <h3 className="font-display text-lg font-bold text-[#542F3A]">
                  How MyReset Supports Ongoing Practice
                </h3>
                <span className="text-xs font-medium text-[#7A756F]">5 core rhythms</span>
              </div>

              <div className="space-y-3">
                {capabilities.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-4 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] flex items-start gap-4"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white border border-[#E2D9C8] text-[#C96B4B] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                          <h4 className="font-display text-base font-bold text-[#542F3A]">
                            <span className="font-mono text-xs text-[#C96B4B] mr-2">
                              {item.step}
                            </span>
                            {item.label}
                          </h4>
                          <span className="text-[11px] font-medium text-[#7A756F]">
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
