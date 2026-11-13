import React from 'react';
import { Calendar, Clock, Video, User, ArrowRight, Archive } from 'lucide-react';

interface ConversationsSectionProps {
  onExploreConversations: () => void;
  onBecomeMember: () => void;
}

/**
 * Helper checking whether the 13 Nov 2026 6:00 PM EAT session has concluded.
 * Session window: 2026-11-13 18:00 - 19:00 EAT (+03:00).
 */
export function isIdentityFeaturedSessionPast(now: Date = new Date()): boolean {
  const sessionEnd = new Date('2026-11-13T19:00:00+03:00');
  return now.getTime() > sessionEnd.getTime();
}

export const ConversationsSection: React.FC<ConversationsSectionProps> = ({
  onExploreConversations,
  onBecomeMember,
}) => {
  const isPast = isIdentityFeaturedSessionPast();

  const themes = [
    'Personal identity and self-understanding',
    'Change and continuity over time',
    'Navigating seasons of transition',
    'Authenticity amidst evolving roles',
    'Becoming different versions of ourselves',
    'Remaining grounded in what endures',
  ];

  return (
    <section
      id="conversations"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#2E171E] text-[#F7F2EA] border-t border-[#3E212A] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Editorial Column: IDENTITY / THE SHIP OF THESEUS */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B985] mb-3 font-display">
                An Ongoing Conversation on Identity
              </p>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-none mb-2">
                IDENTITY
              </h2>
              <p className="font-serif text-xl sm:text-2xl text-[#E9BBA7] tracking-wide font-medium">
                THE SHIP OF THESEUS
              </p>
            </div>

            <div className="h-px bg-[#E9BBA7]/20 w-full" />

            <p className="font-serif text-base sm:text-lg text-[#F7F2EA]/95 leading-relaxed italic max-w-2xl">
              &ldquo;If something changes piece by piece over time, at what point does it stop being what it once was?&rdquo;
            </p>

            <p className="text-sm sm:text-base text-[#F7F2EA]/80 leading-relaxed max-w-2xl">
              Drawn from the classic thought experiment, The Ship of Theseus is an ongoing conversation series exploring human identity, evolution, and the quiet tension of growing without losing your grounding. Rather than a fixed short series, it continues across seasons—drawing on philosophy, lived experience, practical reflection, and Scripture.
            </p>

            {/* Exploration Themes in Clean Editorial Typographic Grid */}
            <div className="pt-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#D8B985] font-semibold mb-4">
                What the Series Explores
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-xs sm:text-sm text-[#F7F2EA]/85">
                {themes.map((theme, idx) => (
                  <div
                    key={theme}
                    className="flex items-baseline gap-2.5 py-2 border-b border-[#E9BBA7]/15"
                  >
                    <span className="font-mono text-[11px] text-[#D8B985] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{theme}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <button
                type="button"
                onClick={onExploreConversations}
                className="px-7 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all flex items-center gap-2 cursor-pointer min-h-[46px]"
              >
                <span>Explore the Conversation Series</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBecomeMember}
                className="px-6 py-3.5 bg-transparent hover:bg-white/5 text-[#F7F2EA] border border-[#E9BBA7]/30 font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all cursor-pointer min-h-[46px]"
              >
                Join The Reset — It&apos;s Free
              </button>
            </div>
          </div>

          {/* Right Editorial Feature Card: Session Spotlight / Archive */}
          <div className="lg:col-span-5">
            <div className="p-7 sm:p-8 rounded-3xl bg-[#3E212A] border border-[#E9BBA7]/25 space-y-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#E9BBA7]/15 pb-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D8B985] flex items-center gap-1.5">
                  {isPast ? (
                    <>
                      <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Past Conversation · Series Archive</span>
                    </>
                  ) : (
                    <span>Featured Conversation</span>
                  )}
                </span>
                <span className="text-xs text-[#E9BBA7]/80">Ongoing Series</span>
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E9BBA7] block mb-1">
                  IDENTITY · THE SHIP OF THESEUS
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                  Staying Authentic in the Midst of Transitions
                </h3>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-[#F7F2EA]/85 border-t border-b border-[#E9BBA7]/15 py-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[#D8B985] shrink-0" aria-hidden="true" />
                  <span>Friday, 13 November 2026</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#D8B985] shrink-0" aria-hidden="true" />
                  <span>6:00 PM EAT</span>
                </div>
                <div className="flex items-center gap-3">
                  <Video className="w-4 h-4 text-[#D8B985] shrink-0" aria-hidden="true" />
                  <span>Live on Google Meet</span>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#D8B985] shrink-0" aria-hidden="true" />
                  <span>
                    Host: <strong className="text-white">Yishai Sr</strong>
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#F7F2EA]/80 leading-relaxed">
                {isPast
                  ? 'This inaugural dialogue in our ongoing Identity series explored how we remain anchored to core values while our careers, relationships, and responsibilities evolve. Future conversation dates are announced to Reset participants, members, and via the WhatsApp Channel.'
                  : 'An open, reflective dialogue examining how to navigate changing seasons without losing who you are. Join details are shared directly with Reset participants and via our WhatsApp Channel.'}
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onExploreConversations}
                  className="w-full py-3 px-5 rounded-xl bg-[#542F3A] hover:bg-[#C96B4B] border border-[#E9BBA7]/30 text-white text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isPast ? 'View Series & Archive Notes' : 'Session Details & Access'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
