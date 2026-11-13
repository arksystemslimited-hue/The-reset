import React, { useState, useEffect } from 'react';
import {
  CommunityCategory,
  CommunityItem,
  GatheringItem,
  TeamData,
  TeamPriorityItem,
  TeamCharterData,
  AccountabilityCirclePost,
  UserProfileData,
  CommunityVisibility,
} from '../../types/companion';
import {
  getCommunities,
  toggleJoinCommunity,
  createCommunity,
  isCommunityOwnerOrModerator,
} from '../../services/communityService';
import {
  getGatherings,
  rsvpGathering,
  cancelRsvp,
  createGathering,
  downloadIcsCalendar,
} from '../../services/gatheringService';
import { OurResetView } from './OurResetView';
import { TheCommonsView } from './TheCommonsView';
import { ManageCommunityModal } from '../ManageCommunityModal';
import { MemberSubmissionModal } from '../MemberSubmissionModal';
import heroCircleImg from '../../assets/images/hero_african_circle_gathering_1793616419589.jpg';
import gatheringSalonImg from '../../assets/images/gatherings_african_community_salon_1793616419976.jpg';
import {
  Users,
  Calendar,
  Sparkles,
  MapPin,
  Video,
  Clock,
  Plus,
  CheckCircle2,
  Check,
  CalendarPlus,
  X,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  BookOpen,
  Lock,
  Globe,
  UserPlus,
  ExternalLink,
  ChevronRight,
  Settings,
  FileText,
} from 'lucide-react';

interface CommunityViewProps {
  userId: string;
  profile: UserProfileData;
  team: TeamData | null;
  priorities: TeamPriorityItem[];
  charter: TeamCharterData | null;
  circlePosts: AccountabilityCirclePost[];
  onSavePriority: (priority: TeamPriorityItem) => Promise<void>;
  onSaveCharter: (charter: TeamCharterData) => Promise<void>;
  onPostCircleCommitment: (text: string) => Promise<void>;
  onSendEncouragement: (postId: string, text: string) => Promise<void>;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  userId,
  profile,
  team,
  priorities,
  charter,
  circlePosts,
  onSavePriority,
  onSaveCharter,
  onPostCircleCommitment,
  onSendEncouragement,
}) => {
  const [subSection, setSubSection] = useState<'communities' | 'gatherings' | 'commons' | 'circle'>('communities');

  // Communities State
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [communitySearch, setCommunitySearch] = useState('');
  const [createCommunityModalOpen, setCreateCommunityModalOpen] = useState(false);
  const [communityNotice, setCommunityNotice] = useState<string | null>(null);
  const [managingCommunity, setManagingCommunity] = useState<CommunityItem | null>(null);
  const [articleSubmissionOpen, setArticleSubmissionOpen] = useState(false);

  // Create Community Form State
  const [commName, setCommName] = useState('');
  const [commCategory, setCommCategory] = useState<CommunityCategory>('Growth Circle');
  const [commDescription, setCommDescription] = useState('');
  const [commCover, setCommCover] = useState('');
  const [commVisibility, setCommVisibility] = useState<CommunityVisibility>('open');
  const [commRules, setCommRules] = useState('');
  const [submittingCommunity, setSubmittingCommunity] = useState(false);

  // Gatherings State
  const [gatherings, setGatherings] = useState<GatheringItem[]>([]);
  const [gatheringFilter, setGatheringFilter] = useState<'all' | 'virtual' | 'in_person' | 'my_rsvps'>('all');
  const [selectedGathering, setSelectedGathering] = useState<GatheringItem | null>(null);
  const [createGatheringOpen, setCreateGatheringOpen] = useState(false);
  const [rsvpNotification, setRsvpNotification] = useState<string | null>(null);

  // New Gathering Form State
  const [newGathTitle, setNewGathTitle] = useState('');
  const [newGathShortSummary, setNewGathShortSummary] = useState('');
  const [newGathType, setNewGathType] = useState<'virtual' | 'in_person'>('virtual');
  const [newGathDate, setNewGathDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().split('T')[0];
  });
  const [newGathTime, setNewGathTime] = useState('18:00 - 19:30');
  const [newGathTimezone, setNewGathTimezone] = useState('WAT (UTC+1)');
  const [newGathLocation, setNewGathLocation] = useState('');
  const [newGathVirtualLink, setNewGathVirtualLink] = useState('');
  const [newGathCover, setNewGathCover] = useState('');
  const [newGathDescription, setNewGathDescription] = useState('');
  const [newGathCategory, setNewGathCategory] = useState<CommunityCategory>('Growth Circle');
  const [newGathCapacity, setNewGathCapacity] = useState<number>(30);
  const [newGathStatus, setNewGathStatus] = useState<'draft' | 'published'>('published');
  const [submittingGathering, setSubmittingGathering] = useState(false);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    const [commList, gathList] = await Promise.all([
      getCommunities(userId),
      getGatherings(userId),
    ]);
    setCommunities(commList);
    setGatherings(gathList);
  };

  const handleToggleJoin = async (communityId: string) => {
    const updated = await toggleJoinCommunity(communityId, userId);
    setCommunities(updated);
  };

  const handleCreateCommunitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commName.trim() || !commDescription.trim()) return;
    setSubmittingCommunity(true);
    try {
      const parsedRules = commRules
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean);

      await createCommunity({
        name: commName.trim(),
        category: commCategory,
        description: commDescription.trim(),
        coverImage: commCover.trim() || undefined,
        visibility: commVisibility,
        focusTags: [commCategory, commVisibility === 'open' ? 'Open Circle' : 'Curated'],
        meetingCadence: 'Member-guided cadence',
        rules: parsedRules.length > 0 ? parsedRules : undefined,
        createdBy: profile.displayName || profile.email.split('@')[0],
        createdByUserId: userId,
      });

      await loadData();
      setCreateCommunityModalOpen(false);
      setCommName('');
      setCommDescription('');
      setCommCover('');
      setCommRules('');
      setCommunityNotice('Community created successfully and ready for members to discover!');
      setTimeout(() => setCommunityNotice(null), 5000);
    } finally {
      setSubmittingCommunity(false);
    }
  };

  const handleRsvp = async (gatheringId: string) => {
    try {
      const res = await rsvpGathering(
        gatheringId,
        userId,
        profile.displayName || profile.email.split('@')[0],
        profile.email
      );
      await loadData();
      if (selectedGathering && selectedGathering.id === gatheringId) {
        setSelectedGathering(res.gathering);
      }
      if (res.status === 'confirmed') {
        setRsvpNotification(`You're attending "${res.gathering.title}"! Spot confirmed.`);
      } else {
        setRsvpNotification(`Event is at capacity. You are placed on the priority waitlist.`);
      }
      setTimeout(() => setRsvpNotification(null), 4500);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelRsvp = async (gatheringId: string) => {
    const updated = await cancelRsvp(gatheringId, userId);
    await loadData();
    if (selectedGathering && selectedGathering.id === gatheringId) {
      setSelectedGathering(updated);
    }
    setRsvpNotification('RSVP cancelled.');
    setTimeout(() => setRsvpNotification(null), 3500);
  };

  const handleCreateGatheringSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGathTitle.trim() || !newGathDescription.trim()) return;
    setSubmittingGathering(true);
    try {
      await createGathering({
        title: newGathTitle.trim(),
        shortSummary: newGathShortSummary.trim() || newGathDescription.trim().slice(0, 100),
        type: newGathType,
        date: newGathDate,
        time: newGathTime,
        timezone: newGathTimezone,
        location: newGathType === 'virtual' ? (newGathLocation || 'Interactive Cohort Room') : newGathLocation,
        virtualLink: newGathVirtualLink,
        coverImage: newGathCover.trim() || undefined,
        description: newGathDescription.trim(),
        hostName: profile.displayName || profile.email.split('@')[0],
        hostRole: 'Community Convener',
        category: newGathCategory,
        maxCapacity: Number(newGathCapacity) || 30,
        status: newGathStatus,
        tags: [newGathType === 'virtual' ? 'Virtual' : 'In-Person', newGathCategory],
      });
      await loadData();
      setCreateGatheringOpen(false);
      setNewGathTitle('');
      setNewGathShortSummary('');
      setNewGathDescription('');
      setNewGathCover('');
      setRsvpNotification(`Gathering created successfully as ${newGathStatus.toUpperCase()}!`);
      setTimeout(() => setRsvpNotification(null), 5000);
    } finally {
      setSubmittingGathering(false);
    }
  };

  // Filter Communities
  const filteredCommunities = communities.filter((c) => {
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesSearch =
      c.name.toLowerCase().includes(communitySearch.toLowerCase()) ||
      c.description.toLowerCase().includes(communitySearch.toLowerCase()) ||
      c.focusTags.some((t) => t.toLowerCase().includes(communitySearch.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  // Filter Gatherings
  const filteredGatherings = gatherings.filter((g) => {
    if (gatheringFilter === 'virtual') return g.type === 'virtual';
    if (gatheringFilter === 'in_person') return g.type === 'in_person';
    if (gatheringFilter === 'my_rsvps') return g.isUserRsvpd || g.isWaitlisted;
    return true;
  });

  const categoriesList = [
    'All',
    'Growth Circle',
    'Builders & Entrepreneurs',
    'Leadership & Impact',
    'Life Beyond Work',
    'Financial Freedom',
    'Well-Being & Health',
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/90 pb-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#542F3A] bg-[#E9BBA7]/30 border border-[#E9BBA7]/60 px-2.5 py-0.5 rounded-md">
            The Reset Community
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A] tracking-tight mt-1">
            People, Experiences &amp; Ideas
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
            Interest-based circles, social gatherings, and The Commons resource library.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setArticleSubmissionOpen(true)}
            type="button"
            className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold uppercase tracking-wider transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-[0.98]"
          >
            <FileText className="w-4 h-4 text-[#542F3A]" />
            <span>Write an Article</span>
          </button>

          {subSection === 'communities' && (
            <button
              onClick={() => setCreateCommunityModalOpen(true)}
              type="button"
              className="px-4 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer flex items-center gap-1.5 active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>Create a Community</span>
            </button>
          )}

          {subSection === 'gatherings' && (
            <button
              onClick={() => setCreateGatheringOpen(true)}
              type="button"
              className="px-4 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer flex items-center gap-1.5 active:scale-[0.98]"
            >
              <CalendarPlus className="w-4 h-4 text-white" />
              <span>Host a Gathering</span>
            </button>
          )}
        </div>
      </div>

      {/* Global Toast Notice */}
      {communityNotice && (
        <div className="p-3.5 rounded-2xl bg-[#E9BBA7]/20 border border-[#C96B4B]/30 text-[#542F3A] text-xs sm:text-sm flex items-center gap-2.5 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-[#C96B4B] shrink-0" />
          <span>{communityNotice}</span>
        </div>
      )}

      {rsvpNotification && (
        <div className="p-3.5 rounded-2xl bg-[#542F3A] text-[#F7F2EA] text-xs sm:text-sm flex items-center gap-2.5 shadow-md">
          <Sparkles className="w-4 h-4 text-[#E9BBA7] shrink-0" />
          <span>{rsvpNotification}</span>
        </div>
      )}

      {/* Primary Sub-Section Segmented Controls */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-stone-200/60 border border-stone-200/90 overflow-x-auto">
        <button
          type="button"
          onClick={() => setSubSection('communities')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'communities'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <Users className={`w-3.5 h-3.5 ${subSection === 'communities' ? 'text-[#E9BBA7]' : 'text-stone-500'}`} />
          <span>Communities</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-stone-300/60 text-stone-800">
            {communities.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubSection('gatherings')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'gatherings'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <Calendar className={`w-3.5 h-3.5 ${subSection === 'gatherings' ? 'text-[#E9BBA7]' : 'text-stone-500'}`} />
          <span>Gatherings</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-stone-300/60 text-stone-800">
            {gatherings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubSection('commons')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'commons'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <BookOpen className={`w-3.5 h-3.5 ${subSection === 'commons' ? 'text-[#E9BBA7]' : 'text-stone-500'}`} />
          <span>The Commons</span>
        </button>

        <button
          type="button"
          onClick={() => setSubSection('circle')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'circle'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${subSection === 'circle' ? 'text-[#E9BBA7]' : 'text-stone-500'}`} />
          <span>Team &amp; Circles</span>
        </button>
      </div>

      {/* SUB-SECTION 1: COMMUNITIES */}
      {subSection === 'communities' && (
        <div className="space-y-6">
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                placeholder="Search circles by name, tag, or topic..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-1 focus:ring-[#C96B4B]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {categoriesList.slice(0, 4).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  type="button"
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#542F3A] text-white'
                      : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Communities Visual Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCommunities.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all overflow-hidden flex flex-col justify-between group"
              >
                {/* 16:9 Cover Image */}
                <div className="relative aspect-video w-full bg-stone-100 overflow-hidden">
                  <img
                    src={item.coverImage || heroCircleImg}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#542F3A] bg-[#F7F2EA]/95 border border-[#542F3A]/10 px-2 py-0.5 rounded-md backdrop-blur-md">
                      {item.category}
                    </span>
                  </div>

                  {item.visibility && item.visibility !== 'open' && (
                    <div className="absolute top-2.5 right-2.5 bg-black/50 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md backdrop-blur-md flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>{item.visibility === 'request' ? 'Request to Join' : 'Private'}</span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif text-lg font-bold text-[#542F3A] leading-snug mb-1.5">
                      {item.name}
                    </h4>

                    <p className="text-xs text-stone-600 font-normal leading-relaxed mb-3 line-clamp-2">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {item.focusTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[10px] font-medium"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-stone-400" />
                      <span>{item.memberCount} members</span>
                    </span>

                    <div className="flex items-center gap-2">
                      {isCommunityOwnerOrModerator(item, userId) && (
                        <button
                          type="button"
                          onClick={() => setManagingCommunity(item)}
                          className="p-2 rounded-xl border border-stone-200 text-stone-600 hover:text-[#542F3A] hover:bg-stone-50 transition-colors cursor-pointer"
                          title="Manage Circle"
                        >
                          <Settings className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleJoin(item.id)}
                        type="button"
                        className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                          item.isMember
                            ? 'bg-[#FAEDE7] border border-[#E9BBA7] text-[#542F3A] hover:bg-[#E9BBA7]/40'
                            : 'bg-[#C96B4B] hover:bg-[#B05537] text-white shadow-2xs'
                        }`}
                      >
                        {item.isMember ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-[#C96B4B]" />
                            <span>Joined</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 text-white" />
                            <span>Join Circle</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Create Community Callout Banner */}
          <div className="p-6 rounded-3xl bg-[#F7F2EA] border border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#542F3A]/10 text-[#542F3A] flex items-center justify-center shrink-0 border border-[#542F3A]/20">
                <Users className="w-5 h-5 text-[#542F3A]" />
              </div>
              <div>
                <h5 className="font-serif text-base font-bold text-[#542F3A]">
                  Create a Community
                </h5>
                <p className="text-xs text-stone-600">
                  Bring people together around an interest, a goal, or something you want to build.
                </p>
              </div>
            </div>
            <button
              onClick={() => setCreateCommunityModalOpen(true)}
              type="button"
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-xs font-bold uppercase tracking-wider text-[#542F3A] hover:text-[#C96B4B] transition-colors shadow-2xs cursor-pointer shrink-0"
            >
              Start New Circle
            </button>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: GATHERINGS */}
      {subSection === 'gatherings' && (
        <div className="space-y-6">
          {/* Segmented Filter Chips */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-stone-200/60 border border-stone-200/90 overflow-x-auto">
              {[
                { id: 'all', label: 'All Gatherings' },
                { id: 'virtual', label: 'Virtual' },
                { id: 'in_person', label: 'In Person' },
                { id: 'my_rsvps', label: 'My RSVPs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGatheringFilter(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                    gatheringFilter === tab.id
                      ? 'bg-[#542F3A] text-white shadow-xs'
                      : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-xs text-stone-500 font-medium">
              {filteredGatherings.length} events scheduled
            </span>
          </div>

          {/* Visual Event Cards Grid (16:9 Posters, Progressive Disclosure) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredGatherings.map((g) => {
              const formattedDate = new Date(g.date).toLocaleDateString('en-GB', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              });

              return (
                <div
                  key={g.id}
                  className="rounded-3xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all overflow-hidden flex flex-col justify-between group"
                >
                  {/* Event Cover Image */}
                  <div className="relative aspect-video w-full bg-stone-100 overflow-hidden">
                    <img
                      src={g.coverImage || gatheringSalonImg}
                      alt={g.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 backdrop-blur-md ${
                          g.type === 'virtual'
                            ? 'bg-blue-600/90 text-white'
                            : 'bg-[#542F3A]/90 text-white'
                        }`}
                      >
                        {g.type === 'virtual' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                        <span>{g.type === 'virtual' ? 'Virtual' : 'In Person'}</span>
                      </span>

                      <span className="text-[10px] font-semibold text-stone-800 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-md">
                        {g.category}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-xs font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D8B985]" />
                      <span>{formattedDate} · {g.time}</span>
                    </div>
                  </div>

                  {/* Concise Summary Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-lg font-bold text-[#542F3A] leading-snug mb-1.5">
                        {g.title}
                      </h4>

                      <p className="text-xs text-stone-600 font-normal leading-relaxed line-clamp-2 mb-3">
                        {g.shortSummary || g.description}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-stone-500 mb-3 truncate">
                        <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">{g.location}</span>
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedGathering(g)}
                        className="text-xs font-bold text-[#C96B4B] hover:text-[#B05537] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>View Gathering</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-2">
                        {g.isUserRsvpd ? (
                          <span className="px-3 py-1.5 rounded-xl bg-[#FAEDE7] text-[#542F3A] text-xs font-bold flex items-center gap-1 border border-[#E9BBA7]">
                            <Check className="w-3 h-3 text-[#C96B4B]" />
                            <span>Attending</span>
                          </span>
                        ) : g.isWaitlisted ? (
                          <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold flex items-center gap-1 border border-amber-300">
                            <Clock className="w-3 h-3" />
                            <span>Waitlist</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRsvp(g.id)}
                            className="px-4 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-2xs cursor-pointer active:scale-[0.98]"
                          >
                            RSVP
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => downloadIcsCalendar(g)}
                          className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 cursor-pointer shadow-2xs"
                          title="Add to calendar (.ics)"
                        >
                          <CalendarPlus className="w-4 h-4 text-[#542F3A]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: THE COMMONS */}
      {subSection === 'commons' && (
        <TheCommonsView
          userId={userId}
          userName={profile.displayName || profile.email.split('@')[0]}
          userEmail={profile.email}
        />
      )}

      {/* SUB-SECTION 4: TEAM & CIRCLE */}
      {subSection === 'circle' && (
        <OurResetView
          userId={userId}
          userName={profile.displayName || profile.email.split('@')[0]}
          team={team}
          priorities={priorities}
          charter={charter}
          circlePosts={circlePosts}
          onSavePriority={onSavePriority}
          onSaveCharter={onSaveCharter}
          onPostCircleCommitment={onPostCircleCommitment}
          onSendEncouragement={onSendEncouragement}
        />
      )}

      {/* PROGRESSIVE DISCLOSURE: EVENT DETAIL MODAL */}
      {selectedGathering && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#542F3A] bg-[#542F3A]/10 px-2.5 py-0.5 rounded-md">
                {selectedGathering.category}
              </span>
              <button
                type="button"
                onClick={() => setSelectedGathering(null)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedGathering.coverImage && (
              <div className="aspect-video w-full rounded-2xl overflow-hidden mb-4 border border-stone-200">
                <img
                  src={selectedGathering.coverImage}
                  alt={selectedGathering.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A] mb-2">
              {selectedGathering.title}
            </h3>

            <div className="space-y-1.5 text-xs text-stone-600 mb-4 bg-white p-4 rounded-2xl border border-stone-200/80">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#542F3A]" />
                <span className="font-semibold text-stone-800">
                  {new Date(selectedGathering.date).toLocaleDateString('en-GB', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                <span>· {selectedGathering.time} {selectedGathering.timezone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#542F3A]" />
                <span>{selectedGathering.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#542F3A]" />
                <span>Host: {selectedGathering.hostName} ({selectedGathering.hostRole})</span>
              </div>
            </div>

            <div className="mb-6">
              <h5 className="font-serif text-xs font-bold text-[#542F3A] uppercase tracking-wider mb-1.5">
                About this Gathering
              </h5>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal whitespace-pre-line">
                {selectedGathering.description}
              </p>
            </div>

            {selectedGathering.virtualLink && selectedGathering.isUserRsvpd && (
              <div className="p-4 rounded-2xl bg-[#FAEDE7] border border-[#E9BBA7] text-[#542F3A] text-xs mb-6 flex items-center justify-between">
                <div>
                  <span className="font-bold block">Room Link Unlocked</span>
                  <p className="text-[11px] text-[#54504B]">Live session room active 10 min before start.</p>
                </div>
                <a
                  href={selectedGathering.virtualLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <span>Join Room</span>
                  <ExternalLink className="w-3 h-3 text-white" />
                </a>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-stone-200 gap-3">
              <button
                type="button"
                onClick={() => downloadIcsCalendar(selectedGathering)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-[#292725] flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-[#542F3A]" />
                <span>Save to Calendar</span>
              </button>

              {selectedGathering.isUserRsvpd ? (
                <button
                  type="button"
                  onClick={() => handleCancelRsvp(selectedGathering.id)}
                  className="px-5 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold uppercase tracking-wider hover:bg-red-100 cursor-pointer"
                >
                  Cancel Attendance
                </button>
              ) : selectedGathering.isWaitlisted ? (
                <button
                  type="button"
                  onClick={() => handleCancelRsvp(selectedGathering.id)}
                  className="px-5 py-2.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-semibold uppercase tracking-wider hover:bg-amber-100 cursor-pointer"
                >
                  Leave Waitlist
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRsvp(selectedGathering.id)}
                  className="px-6 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer flex items-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Confirm RSVP</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE A COMMUNITY MODAL */}
      {createCommunityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleCreateCommunitySubmit}
            className="w-full max-w-lg bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725] max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#542F3A]/10 text-[#542F3A]">
                  <Users className="w-5 h-5 text-[#542F3A]" />
                </div>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">Create a Community</h3>
                  <p className="text-[11px] text-stone-500">
                    Bring people together around an interest, a goal, or something you want to build.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateCommunityModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Community Name
                </label>
                <input
                  type="text"
                  required
                  value={commName}
                  onChange={(e) => setCommName(e.target.value)}
                  placeholder="e.g. Accra Creative Founders or Sunday Running Circle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Interest Category
                  </label>
                  <select
                    value={commCategory}
                    onChange={(e) => setCommCategory(e.target.value as CommunityCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                  >
                    <option value="Growth Circle">Growth Circle</option>
                    <option value="Builders & Entrepreneurs">Builders & Entrepreneurs</option>
                    <option value="Leadership & Impact">Leadership & Impact</option>
                    <option value="Life Beyond Work">Life Beyond Work</option>
                    <option value="Financial Freedom">Financial Freedom</option>
                    <option value="Well-Being & Health">Well-Being & Health</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Membership Access
                  </label>
                  <select
                    value={commVisibility}
                    onChange={(e) => setCommVisibility(e.target.value as CommunityVisibility)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                  >
                    <option value="open">Open (Anyone can join)</option>
                    <option value="request">Request to Join</option>
                    <option value="private">Private (Invite only)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Short Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={commDescription}
                  onChange={(e) => setCommDescription(e.target.value)}
                  placeholder="What is the focus of this circle? What will members experience?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={commCover}
                  onChange={(e) => setCommCover(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Community Guidelines / Rules (Optional, one per line)
                </label>
                <textarea
                  rows={3}
                  value={commRules}
                  onChange={(e) => setCommRules(e.target.value)}
                  placeholder="1. Honest peer support&#10;2. Respect confidentiality&#10;3. No commercial solicitation"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm font-mono text-[11px] focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCreateCommunityModalOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingCommunity}
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                {submittingCommunity ? 'Creating...' : 'Create Community'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* HOST A GATHERING MODAL */}
      {createGatheringOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleCreateGatheringSubmit}
            className="w-full max-w-xl bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#542F3A]/10 text-[#542F3A]">
                  <CalendarPlus className="w-5 h-5 text-[#542F3A]" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">Host a Gathering</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateGatheringOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Gathering Title
                </label>
                <input
                  type="text"
                  required
                  value={newGathTitle}
                  onChange={(e) => setNewGathTitle(e.target.value)}
                  placeholder="e.g. Saturday Morning Coastal Walk & Peer Debrief"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  One-Line Short Summary (Displays on Card)
                </label>
                <input
                  type="text"
                  required
                  value={newGathShortSummary}
                  onChange={(e) => setNewGathShortSummary(e.target.value)}
                  placeholder="e.g. A screen-free 4km walk followed by guided peer strategy discussions."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Format
                  </label>
                  <select
                    value={newGathType}
                    onChange={(e) => setNewGathType(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  >
                    <option value="virtual">Virtual (Online Room)</option>
                    <option value="in_person">In Person (Physical Venue)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Category
                  </label>
                  <select
                    value={newGathCategory}
                    onChange={(e) => setNewGathCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  >
                    <option value="Growth Circle">Growth Circle</option>
                    <option value="Builders & Entrepreneurs">Builders & Entrepreneurs</option>
                    <option value="Leadership & Impact">Leadership & Impact</option>
                    <option value="Life Beyond Work">Life Beyond Work</option>
                    <option value="Financial Freedom">Financial Freedom</option>
                    <option value="Well-Being & Health">Well-Being & Health</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newGathDate}
                    onChange={(e) => setNewGathDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Time Window
                  </label>
                  <input
                    type="text"
                    required
                    value={newGathTime}
                    onChange={(e) => setNewGathTime(e.target.value)}
                    placeholder="18:00 - 19:30"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Timezone
                  </label>
                  <input
                    type="text"
                    required
                    value={newGathTimezone}
                    onChange={(e) => setNewGathTimezone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Location or Venue
                </label>
                <input
                  type="text"
                  required
                  value={newGathLocation}
                  onChange={(e) => setNewGathLocation(e.target.value)}
                  placeholder={newGathType === 'virtual' ? 'Interactive Cohort Room (Google Meet)' : 'Waterfront Promenade, Lekki / Accra Hub'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              {newGathType === 'virtual' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Meeting URL (Google Meet / Zoom)
                  </label>
                  <input
                    type="url"
                    value={newGathVirtualLink}
                    onChange={(e) => setNewGathVirtualLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={newGathCover}
                  onChange={(e) => setNewGathCover(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Detailed Description &amp; Agenda
                </label>
                <textarea
                  required
                  rows={3}
                  value={newGathDescription}
                  onChange={(e) => setNewGathDescription(e.target.value)}
                  placeholder="Detailed breakdown of what to expect, who should attend, and any preparations."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={newGathCapacity}
                    onChange={(e) => setNewGathCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Status
                  </label>
                  <select
                    value={newGathStatus}
                    onChange={(e) => setNewGathStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCreateGatheringOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingGathering}
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                {submittingGathering ? 'Saving...' : 'Save Gathering'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Manage Community Modal */}
      {managingCommunity && (
        <ManageCommunityModal
          community={managingCommunity}
          userId={userId}
          onClose={() => setManagingCommunity(null)}
          onUpdated={(updated) => {
            setCommunities((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            setCommunityNotice(`Updated "${updated.name}" successfully.`);
            setTimeout(() => setCommunityNotice(null), 3500);
          }}
          onArchived={(id) => {
            setCommunities((prev) => prev.filter((c) => c.id !== id));
            setCommunityNotice('Circle archived successfully.');
            setTimeout(() => setCommunityNotice(null), 3500);
          }}
        />
      )}

      {/* Member Article Submission Modal */}
      {articleSubmissionOpen && (
        <MemberSubmissionModal
          submission={null}
          userId={userId}
          userName={profile.displayName || 'Member'}
          userEmail={profile.email}
          onClose={() => setArticleSubmissionOpen(false)}
          onSaved={(sub) => {
            setCommunityNotice(`Article "${sub.title}" submitted for editorial review!`);
            setTimeout(() => setCommunityNotice(null), 4000);
          }}
        />
      )}
    </div>
  );
};
