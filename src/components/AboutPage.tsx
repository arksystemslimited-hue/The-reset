import React, { useEffect } from 'react';
import {
  Compass,
  Sparkles,
  Heart,
  Target,
  Users,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import heroImg from '../assets/images/hero_african_circle_gathering_1793616419589.jpg';

interface AboutPageProps {
  onNavigateHome: () => void;
  onNavigatePage: (path: string) => void;
  onReserveClick: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigateHome,
  onNavigatePage,
  onReserveClick,
}) => {
  useEffect(() => {
    updatePageSeo({
      title: 'About The Reset — A Space For Becoming',
      description:
        'The Reset is a personal growth community that brings individuals together through meaningful experiences, practical learning and intentional action across Grow, Discover, Connect and Move.',
      canonicalUrl: 'https://thereset.co.ke/about',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'About', url: 'https://thereset.co.ke/about' },
      ],
    });
  }, []);

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Editorial Header */}
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <Compass className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>About The Reset</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#542F3A] tracking-tight mb-6 leading-[1.1] text-balance">
          A space for becoming.
        </h1>
        <p className="text-[#54504B] text-lg sm:text-xl leading-relaxed text-balance">
          The Reset is a personal growth community that brings individuals together through meaningful experiences, practical learning and intentional action, helping them grow, connect and make meaningful progress in their lives.
        </p>
      </div>

      {/* Central Visual & Narrative */}
      <div className="rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md mb-14 relative">
        <img
          src={heroImg}
          alt="The Reset community gathering"
          className="w-full h-auto object-cover max-h-[460px]"
          loading="eager"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
        <div className="absolute bottom-6 left-6 right-6 text-white max-w-2xl">
          <span className="text-xs uppercase tracking-widest text-[#E9BBA7] font-bold block mb-1">
            Our Central Belief
          </span>
          <p className="font-serif text-lg sm:text-2xl font-medium leading-snug drop-shadow-xs">
            &ldquo;Growth is ongoing. It is shaped by experiences, learning, relationships and decisions. We do not position people as broken individuals who need fixing.&rdquo;
          </p>
        </div>
      </div>

      {/* The Story & Why We Exist */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
        <div className="md:col-span-4">
          <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#C96B4B] block mb-2">
            Why The Reset Exists
          </span>
          <h2 className="font-display text-2xl font-bold text-[#542F3A] leading-snug">
            Moving beyond quick fixes &amp; toxic hustle culture.
          </h2>
        </div>

        <div className="md:col-span-8 space-y-5 text-[#54504B] text-base leading-relaxed">
          <p>
            Much of modern personal development is built on shame: convincing people they are failing, broken, or perpetually falling behind unless they adopt exhausting morning routines and artificial hustle benchmarks.
          </p>
          <p>
            At The Reset, we believe something different. Meaningful progress happens when adults have intentional time to pause, reflect without self-punishment, acquire practical life skills, and connect with people who share their values.
          </p>
          <p className="font-serif text-[#542F3A] text-lg italic border-l-2 border-[#C96B4B] pl-4 my-4">
            &ldquo;Don&apos;t start over. Start wiser. Continuity over perfection.&rdquo;
          </p>
          <p>
            Whether through our signature 30-Day Reset cohort, intimate reading circles, financial wellbeing masterclasses, or peer accountability circles, we build spaces where growth is steady, human, and grounded in real life.
          </p>
        </div>
      </div>

      {/* What The Reset Is Not Distinction Section */}
      <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E2D9C8] shadow-sm mb-16">
        <h3 className="font-display text-2xl font-bold text-[#542F3A] mb-4">
          An Important Distinction
        </h3>
        <p className="text-sm text-[#54504B] leading-relaxed mb-6">
          To understand The Reset, it helps to know what we consciously choose not to be:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#54504B]">
          <div className="p-4 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">Not merely a 30-day website</strong>
            <span>The 30-Day Reset is our flagship annual cohort, but it is one door into a year-round personal growth community.</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">Not conventional coaching</strong>
            <span>We do not sell rigid guru prescriptions. We provide frameworks, tools, and communal dialogue for your own self-authorship.</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">Not generic wellness or fluff</strong>
            <span>We focus heavily on pragmatic life foundations: financial wellbeing, physical vitality, habit architecture, and 90-day execution.</span>
          </div>
          <div className="p-4 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8]">
            <strong className="text-[#542F3A] block mb-1">Not a social media clone</strong>
            <span>No vanity feeds, endless scrolling, or performative status badges. Quiet, respectful, high-substance connection.</span>
          </div>
        </div>
      </div>

      {/* The Four Pillars Narrative */}
      <div className="mb-16">
        <h3 className="font-display text-2xl font-bold text-[#542F3A] mb-8 text-center">
          Our Four Pillars
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            {
              code: 'GROW',
              title: 'Personal Development',
              desc: 'Self-awareness, health, financial well-being, habits and life skills that sustain you through life’s transitions.',
            },
            {
              code: 'DISCOVER',
              title: 'Learning & Exploration',
              desc: 'Curated books, workshops, conversations, creative interests and multidisciplinary ideas to broaden your perspective.',
            },
            {
              code: 'CONNECT',
              title: 'Community & Accountability',
              desc: 'Intimate circles, peer relationships, and shared experiences where you can be honest about challenges and celebrate wins.',
            },
            {
              code: 'MOVE',
              title: 'Action & Momentum',
              desc: 'Practical 90-day roadmaps, personal projects, bite-sized daily steps and consistent progress without burnout.',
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

      {/* Call to action */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#542F3A] text-white text-center shadow-lg">
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
          Join a community for becoming.
        </h3>
        <p className="text-[#E9BBA7]/90 text-sm max-w-xl mx-auto mb-6">
          Whether you begin with our 30-Day Reset cohort or join an intentional living circle, we welcome you to grow alongside us.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReserveClick}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
          >
            Join The Reset
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('/community')}
            className="w-full sm:w-auto px-6 py-3.5 bg-transparent hover:bg-white/10 text-white border border-[#E9BBA7]/40 font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            Explore Communities
          </button>
        </div>
      </div>
    </div>
  );
};
