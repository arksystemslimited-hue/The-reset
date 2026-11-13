import React, { useEffect } from 'react';
import { Calendar, Clock, Video, User, ArrowRight, Archive, BookOpen } from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import { isIdentityFeaturedSessionPast } from './ConversationsSection';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

interface ConversationsPageProps {
  onNavigateHome: () => void;
  onBecomeMember: () => void;
  onNavigatePage: (path: string) => void;
}

export const ConversationsPage: React.FC<ConversationsPageProps> = ({
  onBecomeMember,
  onNavigatePage,
}) => {
  const isPast = isIdentityFeaturedSessionPast();

  useEffect(() => {
    updatePageSeo({
      title: 'IDENTITY — The Ship of Theseus | Ongoing Conversations | The Reset',
      description:
        'An ongoing conversation series exploring personal identity, change, continuity, authenticity, and remaining grounded through life transitions.',
      canonicalUrl: 'https://thereset.co.ke/conversations',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Conversations', url: 'https://thereset.co.ke/conversations' },
      ],
    });
  }, []);

  const explorationThemes = [
    {
      num: '01',
      title: 'Personal identity & self-understanding',
      text: 'Separating who you are from the roles, titles, and temporary expectations you carry in each season.',
    },
    {
      num: '02',
      title: 'Change & continuity',
      text: 'Tracing the thread that connects your past self, your present convictions, and the person you are becoming.',
    },
    {
      num: '03',
      title: 'Navigating transitions',
      text: 'Holding steady through career shifts, relocation, grief, responsibility changes, and new chapters.',
    },
    {
      num: '04',
      title: 'Authenticity without performance',
      text: 'Living with internal alignment rather than curated image-making or pressure to stay static.',
    },
    {
      num: '05',
      title: 'Becoming different versions of ourselves',
      text: 'Making room for genuine growth and unlearning outdated habits without betraying your core values.',
    },
    {
      num: '06',
      title: 'Remaining grounded across seasons',
      text: 'Drawing wisdom from philosophy, lived human experience, practical reflection, and Scripture.',
    },
  ];

  return (
    <div className="bg-[#F7F2EA] text-[#292725]">
      {/* Minimalist Editorial Broadsheet Hero */}
      <section className="bg-[#2E171E] text-[#F7F2EA] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#3E212A]">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B985] font-display">
              The Reset Conversations · Ongoing Series
            </p>
            <div>
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-none mb-3">
                IDENTITY
              </h1>
              <p className="font-serif text-2xl sm:text-3xl text-[#E9BBA7] tracking-wide">
                THE SHIP OF THESEUS
              </p>
            </div>
            <p className="text-sm sm:text-base text-[#D8B985] uppercase tracking-[0.16em] font-medium">
              An Ongoing Conversation on Identity
            </p>
            <div className="h-px bg-[#E9BBA7]/20 w-full max-w-md" />
            <blockquote className="font-serif text-lg sm:text-2xl text-white/95 italic leading-relaxed">
              &ldquo;If something changes piece by piece over time, at what point does it stop being what it once was?&rdquo;
            </blockquote>
            <p className="text-sm sm:text-base text-[#F7F2EA]/80 leading-relaxed max-w-2xl">
              The Ship of Theseus thought experiment asks how something endures even as every component is gradually replaced. Applied to human life, it invites an honest question: as our beliefs, work, relationships, and seasons evolve, how do we grow without losing who we are?
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto py-14 sm:py-20 px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Session Notice: Automatically displays in Archive if past, or Featured if active */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-2 font-display">
                {isPast ? 'Past Conversations · Series Archive' : 'Featured Live Conversation'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
                {isPast
                  ? 'Archived Session & Upcoming Schedule'
                  : 'Staying Authentic in the Midst of Transitions'}
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#54504B]">
              Ongoing Conversation Series
            </span>
          </div>

          <div className="p-7 sm:p-10 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#54504B] border-b border-[#E2D9C8] pb-4">
              <span className="font-bold uppercase tracking-wider text-[#542F3A]">
                IDENTITY · THE SHIP OF THESEUS
              </span>
              <span aria-hidden="true" className="text-[#D8B985]">·</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#C96B4B]">
                {isPast && <Archive className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{isPast ? 'Held 13 November 2026' : 'Featured Session'}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-7 space-y-4">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A] leading-snug">
                  Staying Authentic in the Midst of Transitions
                </h3>
                <p className="text-sm sm:text-base text-[#54504B] leading-relaxed">
                  Life transitions—whether shifts in career, faith, family responsibilities, or personal convictions—often test our sense of continuity. This dialogue examines how to honour growth and adaptation while staying tethered to genuine integrity and purpose.
                </p>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  Our conversations draw openly on philosophy, lived personal experience, practical reflection, and Scripture—creating space for thoughtful dialogue rather than surface-level answers.
                </p>
              </div>

              <div className="md:col-span-5 p-6 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-3 text-xs sm:text-sm text-[#292725]">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[#C96B4B] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#542F3A]">Date:</strong> Friday, 13 November 2026
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#C96B4B] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#542F3A]">Time:</strong> 6:00 PM EAT
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Video className="w-4 h-4 text-[#C96B4B] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#542F3A]">Platform:</strong> Live on Google Meet
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#C96B4B] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#542F3A]">Host:</strong> Yishai Sr
                  </span>
                </div>

                <div className="pt-3 border-t border-[#E2D9C8] text-xs text-[#54504B] leading-relaxed">
                  {isPast ? (
                    <span>
                      This session has concluded and is archived under The Ship of Theseus series. Next session announcements are shared with Reset members and via our WhatsApp Channel.
                    </span>
                  ) : (
                    <span>
                      Google Meet access details are shared directly with Reset members and posted on our official WhatsApp Channel ahead of 6:00 PM.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ongoing Nature & Six Core Lenses */}
        <div>
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-2 font-display">
              Series Architecture
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A] mb-3">
              An ongoing exploration, not a closed module.
            </h2>
            <p className="text-sm sm:text-base text-[#54504B] leading-relaxed">
              Identity is never settled once and filed away. Because human growth unfolds across seasons, The Ship of Theseus remains an open, continuing series inside The Reset community.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {explorationThemes.map((item) => (
              <div
                key={item.num}
                className="p-6 rounded-3xl bg-white border border-[#E2D9C8] space-y-2.5"
              >
                <span className="font-mono text-xs font-bold text-[#C96B4B] tabular-nums block">
                  {item.num}.
                </span>
                <h3 className="font-display text-lg font-bold text-[#542F3A] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Participation Callout */}
        <div className="p-8 sm:p-10 rounded-3xl bg-[#542F3A] text-[#F7F2EA] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E9BBA7] block">
              Join Future Conversations
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Receive announcements for upcoming sessions.
            </h3>
            <p className="text-xs sm:text-sm text-[#F7F2EA]/85 leading-relaxed">
              Selected open conversations welcome new community participants at no cost, alongside deeper dialogue circles in Annual Membership (KES 1,000/year). Session updates are shared on our official WhatsApp Channel.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={onBecomeMember}
              className="px-6 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Join The Reset — It&apos;s Free</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 bg-[#3E212A] hover:bg-[#2E171E] text-[#F7F2EA] border border-[#E9BBA7]/30 font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#E9BBA7]" />
              <span>WhatsApp Channel</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
