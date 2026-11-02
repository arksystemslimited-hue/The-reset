import React from 'react';
import { Calendar, Users, MapPin, ArrowRight, BookOpen, Coffee, Video, Sparkles } from 'lucide-react';
import gatheringPhoto from '../assets/images/gatherings_african_community_salon_1793616419976.jpg';

interface GatheringsSectionProps {
  onNavigatePage?: (path: string) => void;
  onJoinClick?: () => void;
}

export const GatheringsSection: React.FC<GatheringsSectionProps> = ({
  onNavigatePage,
  onJoinClick,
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

  const gatherings = [
    {
      id: 'g-1',
      title: 'Intentional Living Reading Circle',
      type: 'Reading Circle',
      pillar: 'DISCOVER',
      schedule: 'Every alternate Thursday · 7:00 PM EAT',
      format: 'Virtual & Nairobi Meetup',
      description:
        'Discussing selected chapters on focus, essentialism, and mindful productivity with fellow community members.',
      icon: BookOpen,
      badgeColor: 'text-[#C96B4B] bg-[#C96B4B]/10',
    },
    {
      id: 'g-2',
      title: '90-Day Money Plan Workshop',
      type: 'Practical Learning',
      pillar: 'GROW',
      schedule: 'Saturday, 22 November 2026 · 10:00 AM EAT',
      format: 'Interactive Workshop',
      description:
        'A roll-up-your-sleeves financial audit session: building cashflow cushions, managing debts, and setting sustainable goals.',
      icon: Coffee,
      badgeColor: 'text-[#542F3A] bg-[#542F3A]/10',
    },
    {
      id: 'g-3',
      title: 'Sunday Evening Reflection & Weekly Alignment',
      type: 'Accountability Circle',
      pillar: 'CONNECT',
      schedule: 'Sundays · 8:00 PM EAT',
      format: 'Live Circle Call',
      description:
        'A quiet 45-minute guided space to close out your week, review lessons, and set 3 core priorities for the week ahead.',
      icon: Video,
      badgeColor: 'text-[#9A773F] bg-[#D8B985]/20',
    },
  ];

  return (
    <section id="gatherings" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] border-t border-[#E2D9C8]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
              <Users className="w-3.5 h-3.5 text-[#C96B4B]" />
              <span>Shared Experiences &amp; Circles</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
              Gatherings for thoughtful connection.
            </h2>
            <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
              Growth thrives when shared. Join reading circles, watch parties, live workshops, and weekly accountability meetups with people who value intentional progress.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/community"
              onClick={(e) => handleNav('/community', e)}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#542F3A] hover:text-[#C96B4B] uppercase tracking-wider transition-colors"
            >
              <span>Explore All Communities</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Hero Editorial Card + Upcoming Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Left Column: Image-led Editorial Showcase */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md bg-white">
            <div className="aspect-4/3 w-full overflow-hidden relative group">
              <img
                src={gatheringPhoto}
                alt="An African community circle engaged in a workshop and reading discussion in a sunlit outdoor pavilion"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#E9BBA7] block mb-1">
                  Community In Motion
                </span>
                <p className="font-serif text-base font-bold drop-shadow-xs">
                  &ldquo;A space where conversations are genuine and nobody has to pretend.&rdquo;
                </p>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 text-xs text-[#54504B] mb-2">
                <span>The Reset Community Gatherings</span>
                <span aria-hidden="true">·</span>
                <span>Hybrid &amp; Virtual</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#542F3A] mb-2">
                Intimate, Non-Performative Spaces
              </h3>
              <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-4">
                Our gatherings are intentionally designed to be relaxed, candid, and grounded in real everyday realities—not corporate networking or superficial pep talks.
              </p>
              <button
                onClick={onJoinClick || (() => handleNav('/community'))}
                type="button"
                className="w-full py-3 bg-[#542F3A] hover:bg-[#3E212A] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-[0.98] cursor-pointer"
              >
                Join An Upcoming Circle
              </button>
            </div>
          </div>

          {/* Right Column: 3 Gathering Cards */}
          <div className="lg:col-span-7 space-y-4">
            {gatherings.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#C96B4B]/50 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <div className="flex items-center gap-2 text-xs text-[#54504B]">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${item.badgeColor}`}>
                          {item.type}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#542F3A]">{item.pillar}</span>
                      </div>
                      <span className="text-[11px] text-[#54504B] font-medium flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#C96B4B]" />
                        <span>{item.format}</span>
                      </span>
                    </div>

                    <h4 className="font-display text-lg font-bold text-[#542F3A] mb-1.5">
                      {item.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-4">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2D9C8]/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-[#542F3A] font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-[#C96B4B]" />
                      <span>{item.schedule}</span>
                    </div>

                    <button
                      type="button"
                      onClick={onJoinClick || (() => handleNav('/community'))}
                      className="text-[#C96B4B] hover:text-[#B05537] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>RSVP in Community</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
