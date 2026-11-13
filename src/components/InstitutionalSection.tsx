import React from 'react';
import { Building2, HeartHandshake, ArrowRight, Check } from 'lucide-react';

interface InstitutionalSectionProps {
  onExploreInstitutional: () => void;
  onDiscussEngagement: () => void;
}

export const InstitutionalSection: React.FC<InstitutionalSectionProps> = ({
  onExploreInstitutional,
  onDiscussEngagement,
}) => {
  const corporateServices = [
    {
      title: 'Team Building & Alignment',
      detail: 'Thoughtful team retreats and facilitated sessions that strengthen trust, shared purpose, and practical collaboration.',
    },
    {
      title: 'Personal & Professional Development',
      detail: 'Structured learning experiences equipping staff with clarity, self-management, financial steadiness, and intentional habits.',
    },
    {
      title: 'Leadership Development',
      detail: 'Grounded leadership formation focused on character, self-awareness, decision-making, and healthy people stewardship.',
    },
    {
      title: 'Workplace Well-being & Resilience',
      detail: 'Practical programmes addressing burnout, sustainable work rhythms, emotional steadiness, and whole-person resilience.',
    },
  ];

  const churchServices = [
    {
      title: 'Church Workers & Ministry Team Development',
      detail: 'Restorative development spaces supporting pastors, staff, and ministry workers with renewal, clarity, and sustainable service.',
    },
    {
      title: 'Leadership & Stewardship Development',
      detail: 'Character-anchored formation for elders, ministry leads, and stewards navigating responsibility, wisdom, and healthy culture.',
    },
    {
      title: 'Personal Growth & Life Development',
      detail: 'Faith-conscious personal growth journeys helping congregation members align daily habits, calling, finances, and purposeful living.',
    },
    {
      title: 'Retreats & Team Experiences',
      detail: 'Facilitated retreats and reflective gatherings designed for discernment, unity, spiritual and practical renewal, and shared direction.',
    },
  ];

  return (
    <section
      id="institutional"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2D9C8] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
              The Reset | Organisational Development &amp; Learning
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight leading-[1.1] text-balance mb-4">
              Partnering with organisations and faith communities to grow people well.
            </h2>
            <p className="text-[#54504B] text-base sm:text-lg leading-relaxed">
              Alongside individual membership, The Reset designs and facilitates tailored development programmes, workshops, and retreats for workplaces and churches.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={onDiscussEngagement}
              className="px-6 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer min-h-[46px]"
            >
              <span>Discuss an Institutional Engagement</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onExploreInstitutional}
              className="px-5 py-3.5 bg-[#F7F2EA] hover:bg-[#EDE4D6] text-[#542F3A] border border-[#E2D9C8] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-colors cursor-pointer min-h-[46px]"
            >
              View Full Brief
            </button>
          </div>
        </div>

        {/* Two Distinct Audiences Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* A. Businesses and Corporates */}
          <div className="p-7 sm:p-9 rounded-3xl bg-[#F7F2EA] border border-[#E2D9C8] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E2D9C8]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#542F3A] text-white flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C96B4B] block">
                      Organisational Track A
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#542F3A]">
                      Businesses &amp; Corporates
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-6">
                Designed for leadership teams, companies, and institutions seeking grounded human development that strengthens workplace culture, personal responsibility, and sustainable performance.
              </p>

              <div className="space-y-4">
                {corporateServices.map((item) => (
                  <div key={item.title} className="p-4 rounded-2xl bg-white border border-[#E2D9C8]">
                    <h4 className="font-display text-sm sm:text-base font-bold text-[#542F3A] flex items-center gap-2 mb-1">
                      <Check className="w-4 h-4 text-[#C96B4B] shrink-0" aria-hidden="true" />
                      <span>{item.title}</span>
                    </h4>
                    <p className="text-xs text-[#54504B] leading-relaxed pl-6">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* B. Churches and Faith-Based Organisations */}
          <div className="p-7 sm:p-9 rounded-3xl bg-[#542F3A] text-[#F7F2EA] border border-[#3E212A] flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E9BBA7]/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C96B4B] text-white flex items-center justify-center shrink-0">
                    <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D8B985] block">
                      Organisational Track B
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                      Churches &amp; Faith-Based Organisations
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#F7F2EA]/85 leading-relaxed mb-6">
                Tailored specifically for congregations, pastoral teams, and Christian ministries caring for the spiritual steadiness, stewardship, life formation, and renewal of their workers and members.
              </p>

              <div className="space-y-4">
                {churchServices.map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20"
                  >
                    <h4 className="font-display text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-1">
                      <Check className="w-4 h-4 text-[#D8B985] shrink-0" aria-hidden="true" />
                      <span>{item.title}</span>
                    </h4>
                    <p className="text-xs text-[#E9BBA7]/90 leading-relaxed pl-6">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
