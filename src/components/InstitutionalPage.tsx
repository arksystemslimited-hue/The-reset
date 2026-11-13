import React, { useEffect } from 'react';
import {
  Building2,
  HeartHandshake,
  ArrowRight,
  Check,
  Compass,
  Users,
  BookOpen,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';

interface InstitutionalPageProps {
  onDiscussEngagement: () => void;
  onNavigatePage: (path: string) => void;
}

export const InstitutionalPage: React.FC<InstitutionalPageProps> = ({
  onDiscussEngagement,
  onNavigatePage,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'Organisational Development & Learning | The Reset',
      description:
        'The Reset partners with businesses, corporates, churches, and faith-based organisations on leadership development, team alignment, staff well-being, ministry formation, and tailored retreats.',
      canonicalUrl: 'https://thereset.co.ke/institutional',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Organisational Services', url: 'https://thereset.co.ke/institutional' },
      ],
    });
  }, []);

  const corporateTracks = [
    {
      title: 'Team Building & Alignment',
      summary: 'Move past superficial icebreakers toward shared clarity, psychological trust, and practical ways of working.',
      outcomes: [
        'Facilitated team offsites and quarterly alignment days',
        'Strengthening cross-functional communication and ownership',
        'Resetting shared team norms during periods of growth or change',
      ],
    },
    {
      title: 'Personal & Professional Development',
      summary: 'Equip employees with everyday life foundations that directly sustain reliability and thoughtful work.',
      outcomes: [
        'Practical workshops on personal planning, focus, and habit design',
        'Structured sessions on personal financial steadiness and decision-making',
        'Guided reflection frameworks adapted for working professionals',
      ],
    },
    {
      title: 'Leadership Development',
      summary: 'Support emerging and established managers to lead from self-awareness, steadiness, and clear stewardship.',
      outcomes: [
        'Identity, values, and decision-making under pressure',
        'Having honest conversations, setting expectations, and coaching peers',
        'Moving from reactive management to intentional leadership rhythm',
      ],
    },
    {
      title: 'Workplace Well-being & Resilience',
      summary: 'Practical formation addressing fatigue, cognitive overload, and sustainable human energy across the organisation.',
      outcomes: [
        'Identifying hidden burnout patterns before disengagement sets in',
        'Establishing realistic recovery boundaries and focused work habits',
        'Practical stress management anchored in everyday routines',
      ],
    },
  ];

  const churchTracks = [
    {
      title: 'Church Workers & Ministry Team Development',
      summary: 'Care for the people who consistently serve others—creating space to breathe, reflect, and serve from wholeness.',
      outcomes: [
        'Structured rest, reflection, and rhythm resets for pastoral staff and volunteers',
        'Navigating the emotional weight of ministry without silent exhaustion',
        'Clear role alignment and healthy collaboration across ministry departments',
      ],
    },
    {
      title: 'Leadership & Stewardship Development',
      summary: 'Form grounded church and ministry leaders around faithful character, discernment, and wise stewardship.',
      outcomes: [
        'Examining identity and calling beyond title or public visibility',
        'Building cultures of mutual accountability, candour, and care',
        'Practical governance, priority setting, and long-term ministry continuity',
      ],
    },
    {
      title: 'Personal Growth & Life Development',
      summary: 'Walk alongside congregation members and young adults in integrating faith, practical habits, work, and finances.',
      outcomes: [
        'Congregation-friendly workshops on intentional living and life stewardship',
        'Bridging spiritual reflection with practical weekly action and financial wisdom',
        'Small-group reflection guides rooted in honesty and Scripture',
      ],
    },
    {
      title: 'Retreats & Team Experiences',
      summary: 'Unhurried, carefully facilitated retreats for church councils, worship teams, youth leaders, and staff.',
      outcomes: [
        'Half-day, full-day, or weekend guided retreat facilitation',
        'Annual planning and discernment spaces away from weekly operational urgency',
        'Shared rhythms of listening, reflection, and practical commitment',
      ],
    },
  ];

  const processSteps = [
    {
      step: '01',
      title: 'Listening & Context Discovery',
      detail: 'We begin with an honest conversation to understand your organisation or church, current season, people needs, and practical constraints.',
      icon: Compass,
    },
    {
      step: '02',
      title: 'Tailored Programme Design',
      detail: 'Rather than forcing a rigid template, we shape workshops, cohorts, or retreat sessions suited to your team and language.',
      icon: BookOpen,
    },
    {
      step: '03',
      title: 'Grounded Facilitation & Follow-Through',
      detail: 'We facilitate warm, intellectually engaging sessions and provide practical reflection tools so insights carry into daily life.',
      icon: Users,
    },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="max-w-3xl mb-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
          The Reset | Organisational Development &amp; Learning
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight leading-[1.08] mb-5 text-balance">
          Human-centred growth for workplaces and faith communities.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed mb-8">
          Strong organisations and healthy churches depend on people who are grounded, reflective, well-equipped, and supported. Through workshops, leadership cohorts, and facilitated retreats, The Reset partners with institutions ready to invest thoughtfully in their people.
        </p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            type="button"
            onClick={onDiscussEngagement}
            className="w-full sm:w-auto px-7 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
          >
            <span>Discuss an Institutional Engagement</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('/membership')}
            className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-[#F7F2EA] text-[#542F3A] border border-[#E2D9C8] font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-colors cursor-pointer min-h-[46px]"
          >
            Explore Individual Membership
          </button>
        </div>
      </div>

      {/* Section A: Businesses & Corporates */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E2D9C8]">
          <div className="w-11 h-11 rounded-2xl bg-[#542F3A] text-white flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C96B4B] block">
              Part A · Corporate &amp; Institutional Practice
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
              Businesses &amp; Corporates
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {corporateTracks.map((track) => (
            <div
              key={track.title}
              className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-[#542F3A] mb-2">
                  {track.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-5">
                  {track.summary}
                </p>
                <ul className="space-y-2.5">
                  {track.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#54504B]">
                      <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section B: Churches & Faith-Based Organisations */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E2D9C8]">
          <div className="w-11 h-11 rounded-2xl bg-[#C96B4B] text-white flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C96B4B] block">
              Part B · Ministry &amp; Congregation Formation
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
              Churches &amp; Faith-Based Organisations
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {churchTracks.map((track) => (
            <div
              key={track.title}
              className="p-6 sm:p-7 rounded-3xl bg-[#542F3A] text-[#F7F2EA] border border-[#3E212A] flex flex-col justify-between shadow-sm"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-white mb-2">
                  {track.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#F7F2EA]/85 leading-relaxed mb-5">
                  {track.summary}
                </p>
                <ul className="space-y-2.5">
                  {track.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#E9BBA7]">
                      <Check className="w-4 h-4 text-[#D8B985] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How Institutional Engagements Work */}
      <section className="mb-14">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] block mb-2 font-display">
            Our Approach
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
            How we work with partner institutions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {processSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="p-6 rounded-3xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E2D9C8] text-[#542F3A] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#C96B4B]" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#C96B4B]">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#542F3A]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Invitation Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#2E171E] text-[#F7F2EA] border border-[#3E212A] text-center shadow-lg">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B985] block mb-2">
          Inquiries &amp; Discovery Calls
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-3">
          Plan an engagement for your team or congregation.
        </h2>
        <p className="text-sm text-[#E9BBA7]/90 max-w-xl mx-auto mb-6 leading-relaxed">
          Share your context, group size, and preferred timing through our inquiry form and our facilitation team will follow up directly.
        </p>
        <button
          type="button"
          onClick={onDiscussEngagement}
          className="px-8 py-4 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Discuss an Institutional Engagement</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
