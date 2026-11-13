import React from 'react';
import { Check, ArrowRight, Compass, Users, BookOpen, Calendar, MessageSquare, Sparkles } from 'lucide-react';

interface MembershipSectionProps {
  onBecomeMember: () => void;
  onLearnMore?: () => void;
  onNavigatePage?: (path: string) => void;
}

export const MembershipSection: React.FC<MembershipSectionProps> = ({
  onBecomeMember,
  onLearnMore,
  onNavigatePage,
}) => {
  const handleUpgradeNav = () => {
    if (onNavigatePage) {
      onNavigatePage('/membership#upgrade');
    } else if (onLearnMore) {
      onLearnMore();
    }
  };

  const freeFeatures = [
    'Welcome & 4-stage orientation journey',
    'Introduction to GROW, DISCOVER, CONNECT & MOVE',
    'Selected open conversations & The Commons guides',
    'Introductory MyReset workspace & WhatsApp Channel',
  ];

  const annualBenefits = [
    {
      title: 'Official Annual Member Status',
      detail: 'Year-round membership in The Reset community with dedicated member recognition.',
      icon: Users,
    },
    {
      title: 'One Annual 30-Day Reset Entitlement',
      detail: 'One full participation entitlement in our flagship 30-Day Reset guided cohort—included in your annual contribution.',
      icon: Calendar,
    },
    {
      title: 'Defined MyReset Member Benefits',
      detail: 'Full continuity features inside the MyReset workspace for 90-day goal clarity, weekly reviews, and accountability.',
      icon: Compass,
    },
    {
      title: 'Selected Member Conversations & Learning',
      detail: 'Access ongoing dialogue series such as The Ship of Theseus on Identity and practical member learning sessions.',
      icon: MessageSquare,
    },
    {
      title: 'Eligible Workshop & Programme Discounts',
      detail: 'Receive member rates on specialist workshops, deep-dive learning sessions, and seasonal programmes.',
      icon: BookOpen,
    },
    {
      title: 'Steady Community Accountability',
      detail: 'Participate in grounded circles, reading groups, and reflection spaces across the year.',
      icon: Sparkles,
    },
  ];

  return (
    <section
      id="membership"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2D9C8] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
            Experience First · Voluntary Membership
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#542F3A] tracking-tight leading-[1.12] text-balance mb-4">
            Start with Free Community Access. Upgrade only when you&apos;re ready.
          </h2>
          <p className="text-[#54504B] text-base leading-relaxed">
            We believe you should experience The Reset&apos;s community and philosophy before making any financial commitment. Join for free to discover our spaces, then choose Annual Membership (KES 1,000/year) whenever you want structured programme participation.
          </p>
        </div>

        {/* Two Distinct Access Stages Side-by-Side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          {/* Stage A: Free Community Access */}
          <div className="lg:col-span-5 p-7 sm:p-8 rounded-3xl bg-[#F7F2EA] text-[#292725] border border-[#E2D9C8] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-xs uppercase tracking-[0.18em] text-[#C96B4B] font-semibold block mb-1">
                    Stage 01 · Entry Point
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
                      Free Community Access
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#542F3A] bg-white border border-[#E2D9C8] px-3 py-1 rounded-lg">
                  KES 0
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                A genuine opportunity to experience The Reset, explore the four pillars, and engage with open conversations—with zero payment required.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-[#292725]">
                {freeFeatures.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onBecomeMember}
              className="w-full px-6 py-3.5 bg-[#542F3A] hover:bg-[#3E212A] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer min-h-[46px]"
            >
              <span>Join The Reset — It&apos;s Free</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Stage B: Voluntary Annual Membership */}
          <div className="lg:col-span-7 p-7 sm:p-8 rounded-3xl bg-[#542F3A] text-[#F7F2EA] border border-[#3E212A] shadow-lg flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#E9BBA7]/20 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-[0.18em] text-[#E9BBA7] font-semibold block mb-1">
                    Stage 02 · Voluntary Upgrade
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                      KES 1,000
                    </span>
                    <span className="text-xs text-[#E9BBA7]">/ year</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#D8B985] text-right">
                  Includes 30-Day Reset
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#F7F2EA]/85 leading-relaxed">
                Annual Membership is a voluntary next step when you are ready for deeper continuity, structured participation in The 30-Day Reset, and member programme benefits.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {annualBenefits.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className="p-3.5 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="w-3.5 h-3.5 text-[#E9BBA7] shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-xs sm:text-sm font-bold text-white leading-snug">
                          {benefit.title}
                        </h3>
                      </div>
                      <p className="text-[11px] text-[#F7F2EA]/75 leading-relaxed">
                        {benefit.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleUpgradeNav}
                className="flex-1 px-6 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer min-h-[46px]"
              >
                <span>Become an Annual Member — KES 1,000/year</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              {onLearnMore && (
                <button
                  type="button"
                  onClick={onLearnMore}
                  className="px-5 py-3.5 bg-transparent hover:bg-white/10 text-[#F7F2EA] border border-[#E9BBA7]/35 font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all duration-200 cursor-pointer min-h-[46px]"
                >
                  Compare Stages
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
