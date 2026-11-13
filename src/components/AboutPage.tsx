import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import heroImg from '../assets/images/hero_african_circle_gathering_1793616419589.jpg';

interface AboutPageProps {
  onNavigateHome: () => void;
  onNavigatePage: (path: string) => void;
  onReserveClick: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigatePage,
  onReserveClick,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'About The Reset | A Space for Becoming',
      description:
        'The Reset is a personal growth and development community combining guided experiences, practical learning, community engagement, and accountability.',
      canonicalUrl: 'https://thereset.co.ke/about',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'About', url: 'https://thereset.co.ke/about' },
      ],
    });
  }, []);

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3 font-display">
          About The Reset · Your growth, in motion.
        </p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#542F3A] tracking-tight mb-6 leading-[1.08] text-balance">
          A Space for Becoming.
        </h1>
        <p className="text-[#54504B] text-lg sm:text-xl leading-relaxed text-balance">
          The Reset is a personal growth and development community that creates opportunities for people to reflect, learn, develop, build meaningful connections and make intentional progress in their lives.
        </p>
      </div>

      {/* Central Photographic Anchor */}
      <div className="rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md mb-14 relative">
        <img
          src={heroImg}
          alt="The Reset community gathering"
          className="w-full h-auto object-cover max-h-[460px]"
          loading="eager"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />
        <div className="absolute bottom-6 left-6 right-6 text-white max-w-2xl">
          <span className="text-xs uppercase tracking-widest text-[#E9BBA7] font-bold block mb-1">
            Our Convictions
          </span>
          <p className="font-serif text-lg sm:text-2xl font-medium leading-snug drop-shadow-xs">
            &ldquo;We combine guided development experiences, practical learning, community engagement and accountability so personal growth becomes an ongoing practice.&rdquo;
          </p>
        </div>
      </div>

      {/* Philosophy & Narrative */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
        <div className="md:col-span-4">
          <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#C96B4B] block mb-2">
            Why The Reset Exists
          </span>
          <h2 className="font-display text-2xl font-bold text-[#542F3A] leading-snug">
            Creating space for steady, intentional becoming.
          </h2>
        </div>

        <div className="md:col-span-8 space-y-5 text-[#54504B] text-base leading-relaxed">
          <p>
            Too often, personal growth is framed around brief bursts of motivation or one-off New Year resolutions that fade within weeks. People are left without practical structure, thoughtful dialogue, or steady community.
          </p>
          <p>
            The Reset exists to offer a different environment: an ongoing community and organisation where reflection meets practical life foundations—across identity, financial well-being, health, relationships, and purposeful action.
          </p>
          <blockquote className="p-5 rounded-2xl bg-white border border-[#E2D9C8] font-serif text-[#542F3A] text-lg italic my-4">
            &ldquo;Don&apos;t start over. Start wiser. Personal development is an ongoing journey supported by community, learning and intentional experiences.&rdquo;
          </blockquote>
          <p>
            Through annual membership, our flagship 30-Day Reset programme, ongoing series such as The Reset Conversations (The Ship of Theseus on Identity), the MyReset digital environment, and institutional services for workplaces and churches, we serve both individuals and organisations seeking meaningful, enduring development.
          </p>
        </div>
      </div>

      {/* Distinctions */}
      <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm mb-16">
        <h3 className="font-display text-2xl font-bold text-[#542F3A] mb-4">
          Understanding The Reset Clearly
        </h3>
        <p className="text-sm text-[#54504B] leading-relaxed mb-6">
          To keep expectations honest and clear, The Reset should be understood as an ongoing personal growth organisation rather than:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#54504B]">
          <div className="p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">Merely a 30-day challenge</strong>
            <span>
              The 30-Day Reset is our flagship guided starting point—included within Annual Membership—rather than the entirety of our work.
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">A motivational speaking platform</strong>
            <span>
              We favour depth, practical exercises, honest reflection, and clear planning over fleeting emotional hype.
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">An isolated event organiser</strong>
            <span>
              Gatherings, workshops, and conversations sit within continuous community rhythms and ongoing accountability.
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">A generic wellness brand</strong>
            <span>
              Our programmes engage whole-life stewardship: identity, financial well-being, health routines, leadership, and community.
            </span>
          </div>
        </div>
      </div>

      {/* Four Pillars */}
      <div className="mb-16">
        <h3 className="font-display text-2xl font-bold text-[#542F3A] mb-8 text-center">
          Our Four Community Pillars
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            {
              code: 'GROW',
              title: 'Personal, Professional & Practical Growth',
              desc: 'Develop personally, professionally and practically through structured learning and intentional habits.',
            },
            {
              code: 'DISCOVER',
              title: 'Identity, Purpose & Perspectives',
              desc: 'Explore identity, purpose, interests and new perspectives across curated dialogue and reading.',
            },
            {
              code: 'CONNECT',
              title: 'Relationships & Community',
              desc: 'Build meaningful relationships, conversations and community grounded in mutual accountability.',
            },
            {
              code: 'MOVE',
              title: 'Intentional Action',
              desc: 'Translate reflection and learning into intentional action and steady 90-day progress.',
            },
          ].map((pillar) => (
            <div
              key={pillar.code}
              className="p-6 rounded-3xl bg-[#F7F2EA] border border-[#E2D9C8] flex flex-col justify-between"
            >
              <div>
                <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#C96B4B] block mb-2">
                  {pillar.code}
                </span>
                <h4 className="font-display text-xl font-bold text-[#542F3A] mb-2">
                  {pillar.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Invitation */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#542F3A] text-white text-center shadow-lg">
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
          Experience The Reset for free.
        </h3>
        <p className="text-[#E9BBA7]/90 text-sm max-w-xl mx-auto mb-6">
          Start with Free Community Access—explore our four pillars, open conversations, and MyReset before deciding on Annual Membership (KES 1,000/year).
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReserveClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <span>Join The Reset — It&apos;s Free</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('/membership')}
            className="w-full sm:w-auto px-6 py-3.5 bg-transparent hover:bg-white/10 text-white border border-[#E9BBA7]/40 font-semibold text-xs sm:text-sm tracking-wide rounded-xl transition-all cursor-pointer"
          >
            Compare Free &amp; Annual Membership
          </button>
        </div>
      </div>
    </div>
  );
};
