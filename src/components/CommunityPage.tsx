import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Heart,
  MessageSquare,
  Lock,
  ChevronRight,
  Compass,
  CheckCircle2,
  Check,
} from 'lucide-react';
import { updatePageSeo } from '../utils/seo';
import { getCommunities, joinCommunity } from '../services/communityService';
import { CommunityItem } from '../types/companion';
import gatheringPhoto from '../assets/images/creative_workshop_gatherings_1793417010465.jpg';

interface CommunityPageProps {
  onNavigateHome: () => void;
  onNavigateCompanion: () => void;
  onNavigateRegister: () => void;
  onNavigatePage: (path: string) => void;
}

export const CommunityPage: React.FC<CommunityPageProps> = ({
  onNavigateHome,
  onNavigateCompanion,
  onNavigateRegister,
  onNavigatePage,
}) => {
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [joinedMap, setJoinedMap] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    updatePageSeo({
      title: 'Community & Accountability Circles | The Reset',
      description:
        'Discover interest-based circles, monthly alignment gatherings, and peer accountability partnerships designed to sustain personal growth, habit change, and authentic dialogue.',
      canonicalUrl: 'https://thereset.co.ke/community',
      breadcrumbs: [
        { name: 'Home', url: 'https://thereset.co.ke/' },
        { name: 'Community', url: 'https://thereset.co.ke/community' },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'The Reset Community & Accountability Circles',
        description:
          'Explaining the role of community, interest circles, and peer accountability in sustainable personal growth.',
        publisher: {
          '@type': 'Organization',
          name: 'The Reset',
          url: 'https://thereset.co.ke',
        },
      },
    });

    getCommunities().then((list) => {
      setCommunities(list);
    });
  }, []);

  const handleJoin = async (comm: CommunityItem) => {
    const isJoined = joinedMap[comm.id];
    if (isJoined) {
      setJoinedMap((prev) => ({ ...prev, [comm.id]: false }));
    } else {
      setJoinedMap((prev) => ({ ...prev, [comm.id]: true }));
      try {
        await joinCommunity(comm.id, 'guest_participant');
      } catch {
        // Handled gracefully
      }
    }
  };

  const categories = [
    { id: 'all', label: 'All Communities' },
    { id: 'Growth Circle', label: 'Growth & Reflection' },
    { id: 'Builders & Entrepreneurs', label: 'Builders & Operators' },
    { id: 'Leadership & Impact', label: 'Leadership' },
    { id: 'Life Beyond Work', label: 'Life Beyond Work' },
  ];

  const filteredCommunities = communities.filter(
    (c) => activeCategory === 'all' || c.category === activeCategory
  );

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C96B4B] mb-3">
          <Users className="w-3.5 h-3.5 text-[#C96B4B]" />
          <span>CONNECT · Communities &amp; Circles</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#542F3A] tracking-tight mb-4 text-balance">
          Grow in good company.
        </h1>
        <p className="text-[#54504B] text-base sm:text-lg leading-relaxed text-balance">
          The Reset brings people together into intimate, high-trust accountability circles and interest communities. No performative cheerleading or vanity feeds—just genuine, grounded human progress.
        </p>
      </div>

      {/* Featured Editorial Visual Card */}
      <div className="rounded-3xl overflow-hidden border border-[#E2D9C8] shadow-md mb-14 relative bg-[#542F3A]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center">
          <div className="md:col-span-6 p-8 sm:p-12 text-white space-y-4">
            <span className="text-xs uppercase tracking-widest text-[#E9BBA7] font-bold block">
              The Reset Social Contract
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              Spaces where nobody has to pretend.
            </h2>
            <p className="text-[#E9BBA7]/90 text-sm leading-relaxed font-normal">
              Unlike public social networks driven by algorithmic engagement, The Reset communities are private, small-group gatherings anchored in honest reflection, mutual encouragement, and shared momentum.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <button
                type="button"
                onClick={onNavigateCompanion}
                className="px-6 py-3 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-[0.98] cursor-pointer"
              >
                Open My Reset Community Hub
              </button>
            </div>
          </div>
          <div className="md:col-span-6 h-full min-h-[300px]">
            <img
              src={gatheringPhoto}
              alt="Community circle in conversation"
              className="w-full h-full object-cover min-h-[300px] max-h-[420px]"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>

      {/* Segmented Filter Controls */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#ECE5D8] max-w-fit mb-8 border border-[#E2D9C8] overflow-x-auto">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-white text-[#542F3A] shadow-xs font-bold'
                  : 'text-[#54504B] hover:text-[#542F3A]'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Communities Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {filteredCommunities.map((comm) => {
          const isJoined = joinedMap[comm.id];
          return (
            <div
              key={comm.id}
              className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#C96B4B]/50 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Unboxed Metadata */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#54504B] mb-2.5">
                  <span className="font-semibold text-[#C96B4B]">{comm.category}</span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span>{comm.memberCount} members</span>
                  <span aria-hidden="true" className="text-[#D8B985]">·</span>
                  <span className="capitalize">{comm.visibility} access</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#542F3A] mb-2">
                  {comm.name}
                </h3>

                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed mb-4">
                  {comm.description}
                </p>

                {comm.meetingCadence && (
                  <div className="flex items-center gap-1.5 text-xs text-[#542F3A] font-medium mb-4">
                    <Calendar className="w-3.5 h-3.5 text-[#C96B4B]" />
                    <span>Meets: {comm.meetingCadence}</span>
                  </div>
                )}

                {/* Focus Tags - unboxed typography */}
                {comm.focusTags && comm.focusTags.length > 0 && (
                  <div className="text-[11px] text-[#54504B] flex flex-wrap gap-2 mb-4">
                    <span className="font-semibold text-[#292725]">Focus:</span>
                    {comm.focusTags.map((tag, idx) => (
                      <span key={idx} className="after:content-['·'] after:ml-2 after:text-[#D8B985] last:after:content-none">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#E2D9C8] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onNavigateCompanion()}
                  className="text-xs text-[#54504B] hover:text-[#542F3A] font-semibold"
                >
                  View Details in My Reset
                </button>

                <button
                  type="button"
                  onClick={() => handleJoin(comm)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                    isJoined
                      ? 'bg-[#E9BBA7]/30 text-[#542F3A] border border-[#E9BBA7]'
                      : 'bg-[#542F3A] hover:bg-[#3E212A] text-white'
                  }`}
                >
                  {isJoined ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#C96B4B]" />
                      <span>Member</span>
                    </>
                  ) : (
                    <>
                      <span>Join Space</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Community Ground Rules */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[#F7F2EA] border border-[#E2D9C8]">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-white border border-[#E2D9C8] text-[#542F3A] shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#C96B4B]" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-[#542F3A] mb-2">
              Our Community Ground Rules: Psychological Safety First
            </h3>
            <div className="space-y-2 text-xs sm:text-sm text-[#54504B] leading-relaxed">
              <p>
                1. <strong>Confidentiality is Absolute:</strong> What is shared in accountability circles stays strictly in that circle. No recording or external sharing is permitted.
              </p>
              <p>
                2. <strong>Zero Toxic Positivity:</strong> It is okay to be tired, stuck, or grieving. Circles are spaces for honest humanity, not performative cheerleading.
              </p>
              <p>
                3. <strong>Optional Participation:</strong> You control what you share. You are never forced to disclose private financial figures or intimate family details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
