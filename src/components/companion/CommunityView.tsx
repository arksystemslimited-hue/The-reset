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
} from '../../types/companion';
import {
  getCommunities,
  toggleJoinCommunity,
  proposeCommunity,
} from '../../services/communityService';
import {
  getGatherings,
  rsvpGathering,
  cancelRsvp,
  createGathering,
  downloadIcsCalendar,
} from '../../services/gatheringService';
import { OurResetView } from './OurResetView';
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
  MessageSquare,
  AlertCircle,
  HelpCircle,
  Share2,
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
  const [subSection, setSubSection] = useState<'communities' | 'gatherings' | 'circle'>('communities');

  // Communities State
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [communitySearch, setCommunitySearch] = useState('');
  const [proposeModalOpen, setProposeModalOpen] = useState(false);
  const [proposalSuccessNotice, setProposalSuccessNotice] = useState<string | null>(null);

  // Proposal Form State
  const [propName, setPropName] = useState('');
  const [propCategory, setPropCategory] = useState<CommunityCategory>('Growth Circle');
  const [propRationale, setPropRationale] = useState('');
  const [submittingProposal, setSubmittingProposal] = useState(false);

  // Gatherings State
  const [gatherings, setGatherings] = useState<GatheringItem[]>([]);
  const [gatheringFilter, setGatheringFilter] = useState<'all' | 'virtual' | 'in_person' | 'my_rsvps'>('all');
  const [createGatheringOpen, setCreateGatheringOpen] = useState(false);
  const [rsvpNotification, setRsvpNotification] = useState<string | null>(null);

  // New Gathering Form State
  const [newGathTitle, setNewGathTitle] = useState('');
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

  const handleProposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propName.trim() || !propRationale.trim()) return;
    setSubmittingProposal(true);
    try {
      await proposeCommunity({
        name: propName.trim(),
        category: propCategory,
        rationale: propRationale.trim(),
        proposedByUserId: userId,
        proposedByName: profile.displayName || profile.email.split('@')[0],
      });
      await loadData();
      setProposeModalOpen(false);
      setPropName('');
      setPropRationale('');
      setProposalSuccessNotice('Your community proposal has been created and listed for members to explore!');
      setTimeout(() => setProposalSuccessNotice(null), 6000);
    } finally {
      setSubmittingProposal(false);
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
      if (res.status === 'confirmed') {
        setRsvpNotification(`You are confirmed for "${res.gathering.title}"! We saved your spot.`);
      } else {
        setRsvpNotification(`Event is currently at capacity. You are placed on the priority waitlist.`);
      }
      setTimeout(() => setRsvpNotification(null), 5000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelRsvp = async (gatheringId: string) => {
    await cancelRsvp(gatheringId, userId);
    await loadData();
    setRsvpNotification('Your RSVP has been cancelled.');
    setTimeout(() => setRsvpNotification(null), 4000);
  };

  const handleCreateGatheringSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGathTitle.trim() || !newGathDescription.trim()) return;
    setSubmittingGathering(true);
    try {
      await createGathering({
        title: newGathTitle.trim(),
        type: newGathType,
        date: newGathDate,
        time: newGathTime,
        timezone: newGathTimezone,
        location: newGathType === 'virtual' ? (newGathLocation || 'Interactive Cohort Room') : newGathLocation,
        virtualLink: newGathVirtualLink,
        description: newGathDescription.trim(),
        hostName: profile.displayName || profile.email.split('@')[0],
        hostRole: 'Community Member & Convener',
        category: newGathCategory,
        maxCapacity: Number(newGathCapacity) || 30,
        status: newGathStatus,
        tags: [newGathType === 'virtual' ? 'Virtual' : 'In-Person', newGathCategory],
      });
      await loadData();
      setCreateGatheringOpen(false);
      setNewGathTitle('');
      setNewGathDescription('');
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
      {/* Community Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-[#193B2B]">
            The Reset Community • Your People & Shared Growth
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#151817]">
            Connect, Converse & Gather
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
            Interest-based circles, virtual masterclasses, and local city walks with fellow travelers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {subSection === 'communities' && (
            <button
              onClick={() => setProposeModalOpen(true)}
              type="button"
              className="px-4 py-2 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-[#A3E635]" />
              <span>Propose Community</span>
            </button>
          )}

          {subSection === 'gatherings' && (
            <button
              onClick={() => setCreateGatheringOpen(true)}
              type="button"
              className="px-4 py-2 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#A3E635]" />
              <span>Create Gathering</span>
            </button>
          )}
        </div>
      </div>

      {/* Global Toast Notice */}
      {proposalSuccessNotice && (
        <div className="p-3.5 rounded-2xl bg-[#ECFCCB] border border-[#A3E635] text-[#193B2B] text-xs sm:text-sm flex items-center gap-2.5 shadow-xs animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-[#193B2B] shrink-0" />
          <span>{proposalSuccessNotice}</span>
        </div>
      )}

      {rsvpNotification && (
        <div className="p-3.5 rounded-2xl bg-[#193B2B] text-[#ECFCCB] text-xs sm:text-sm flex items-center gap-2.5 shadow-md animate-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-[#A3E635] shrink-0" />
          <span>{rsvpNotification}</span>
        </div>
      )}

      {/* Primary Sub-Section Tabs */}
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-stone-200/60 border border-stone-200/90 overflow-x-auto">
        <button
          type="button"
          onClick={() => setSubSection('communities')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'communities'
              ? 'bg-[#193B2B] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <Users className={`w-4 h-4 ${subSection === 'communities' ? 'text-[#A3E635]' : 'text-stone-500'}`} />
          <span>Discover Communities</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-stone-300/60 text-stone-800">
            {communities.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubSection('gatherings')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'gatherings'
              ? 'bg-[#193B2B] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <Calendar className={`w-4 h-4 ${subSection === 'gatherings' ? 'text-[#A3E635]' : 'text-stone-500'}`} />
          <span>Gatherings & Events</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-stone-300/60 text-stone-800">
            {gatherings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubSection('circle')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            subSection === 'circle'
              ? 'bg-[#193B2B] text-white shadow-xs'
              : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
          }`}
        >
          <ShieldCheck className={`w-4 h-4 ${subSection === 'circle' ? 'text-[#A3E635]' : 'text-stone-500'}`} />
          <span>Team & Accountability Circle</span>
        </button>
      </div>

      {/* SUB-SECTION 1: DISCOVER COMMUNITIES */}
      {subSection === 'communities' && (
        <div className="space-y-6">
          {/* Search & Category Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                placeholder="Search circles by name, tag, or topic..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#193B2B]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1 shrink-0 mr-1">
                <Filter className="w-3 h-3" /> Filter:
              </span>
              {categoriesList.slice(0, 4).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  type="button"
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#193B2B] text-white'
                      : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Communities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {filteredCommunities.map((item) => (
              <div
                key={item.id}
                className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div>
                      <span className="text-[10px] uppercase font-semibold tracking-wider text-[#193B2B] bg-[#ECFCCB] px-2 py-0.5 rounded-md">
                        {item.category}
                      </span>
                      <h4 className="font-serif text-lg sm:text-xl font-bold text-[#151817] mt-1.5">
                        {item.name}
                      </h4>
                    </div>
                    {item.isProposed && (
                      <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">
                        Proposed by Member
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-stone-600 font-normal leading-relaxed mb-4">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {item.focusTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[10px] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1 font-semibold text-stone-700">
                      <Users className="w-3.5 h-3.5 text-stone-500" />
                      <span>{item.memberCount} members</span>
                    </span>
                    {item.meetingCadence && (
                      <span className="hidden sm:inline text-[11px] text-stone-500">
                        • {item.meetingCadence}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleJoin(item.id)}
                    type="button"
                    className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
                      item.isMember
                        ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-[#193B2B] hover:bg-[#13241C] text-white shadow-2xs'
                    }`}
                  >
                    {item.isMember ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Joined</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 text-[#A3E635]" />
                        <span>Join Circle</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Propose Prompt Callout */}
          <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECFCCB] text-[#193B2B] flex items-center justify-center shrink-0 border border-[#A3E635]/40">
                <Sparkles className="w-5 h-5 text-[#193B2B]" />
              </div>
              <div>
                <h5 className="font-serif text-base font-bold text-[#151817]">
                  Don&apos;t see your specific focus or location?
                </h5>
                <p className="text-xs text-stone-600 font-normal">
                  Every community in The Reset begins with one member raising their hand. Propose a new group in seconds.
                </p>
              </div>
            </div>
            <button
              onClick={() => setProposeModalOpen(true)}
              type="button"
              className="px-4 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-xs font-semibold uppercase tracking-wider text-[#193B2B] transition-colors shadow-2xs cursor-pointer shrink-0"
            >
              Propose New Community
            </button>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: GATHERINGS & EVENTS */}
      {subSection === 'gatherings' && (
        <div className="space-y-6">
          {/* Gatherings Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setGatheringFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                  gatheringFilter === 'all'
                    ? 'bg-[#193B2B] text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                All Gatherings
              </button>
              <button
                type="button"
                onClick={() => setGatheringFilter('virtual')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                  gatheringFilter === 'virtual'
                    ? 'bg-[#193B2B] text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                Virtual Only
              </button>
              <button
                type="button"
                onClick={() => setGatheringFilter('in_person')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                  gatheringFilter === 'in_person'
                    ? 'bg-[#193B2B] text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                In-Person Walks & Hubs
              </button>
              <button
                type="button"
                onClick={() => setGatheringFilter('my_rsvps')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                  gatheringFilter === 'my_rsvps'
                    ? 'bg-[#193B2B] text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
              >
                My RSVPs
              </button>
            </div>

            <span className="text-xs text-stone-500 font-medium">
              Showing {filteredGatherings.length} upcoming gatherings
            </span>
          </div>

          {/* Gatherings List */}
          <div className="space-y-4">
            {filteredGatherings.map((g) => {
              const isFull = g.maxCapacity ? g.attendeeCount >= g.maxCapacity : false;
              const formattedDate = new Date(g.date).toLocaleDateString('en-GB', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <div
                  key={g.id}
                  className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs hover:shadow-xs transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                          g.type === 'virtual'
                            ? 'bg-blue-50 text-blue-800 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {g.type === 'virtual' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                        <span>{g.type === 'virtual' ? 'Virtual Session' : 'In-Person Gathering'}</span>
                      </span>

                      <span className="text-[10px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                        {g.category}
                      </span>

                      {isFull && (
                        <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          At Capacity (Waitlist Open)
                        </span>
                      )}
                    </div>

                    <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#151817]">
                      {g.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-stone-600 font-normal leading-relaxed">
                      {g.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 pt-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#193B2B]" />
                        <span className="font-medium text-stone-800">{formattedDate}</span>
                        <span className="text-stone-500">• {g.time} {g.timezone}</span>
                      </div>

                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#193B2B] shrink-0" />
                        <span className="truncate">{g.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-stone-500 pt-1">
                      <span>Host: <strong className="text-stone-700">{g.hostName}</strong> ({g.hostRole})</span>
                      <span>•</span>
                      <span>
                        <strong className="text-stone-700">{g.attendeeCount}</strong> attending
                        {g.maxCapacity && ` / ${g.maxCapacity} max`}
                      </span>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-stone-100">
                    {g.isUserRsvpd ? (
                      <div className="flex flex-col items-end gap-1.5 w-full md:w-auto">
                        <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>You are Attending</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => downloadIcsCalendar(g)}
                            type="button"
                            className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 text-xs flex items-center gap-1 cursor-pointer"
                            title="Add to Calendar (.ics)"
                          >
                            <CalendarPlus className="w-3.5 h-3.5 text-[#193B2B]" />
                            <span className="text-[11px]">.ics</span>
                          </button>
                          <button
                            onClick={() => handleCancelRsvp(g.id)}
                            type="button"
                            className="text-[11px] text-stone-400 hover:text-red-700 underline cursor-pointer"
                          >
                            Cancel RSVP
                          </button>
                        </div>
                      </div>
                    ) : g.isWaitlisted ? (
                      <div className="flex flex-col items-end gap-1.5 w-full md:w-auto">
                        <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                          <span>On Waitlist</span>
                        </div>
                        <button
                          onClick={() => handleCancelRsvp(g.id)}
                          type="button"
                          className="text-[11px] text-stone-400 hover:text-red-700 underline cursor-pointer"
                        >
                          Remove from Waitlist
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <button
                          onClick={() => handleRsvp(g.id)}
                          type="button"
                          className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#A3E635]" />
                          <span>{isFull ? 'Join Waitlist' : 'RSVP Now'}</span>
                        </button>

                        <button
                          onClick={() => downloadIcsCalendar(g)}
                          type="button"
                          className="p-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors cursor-pointer"
                          title="Save to Calendar (.ics)"
                        >
                          <CalendarPlus className="w-4 h-4 text-stone-600" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: TEAM & ACCOUNTABILITY CIRCLE */}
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

      {/* PROPOSE COMMUNITY MODAL */}
      {proposeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleProposeSubmit}
            className="w-full max-w-lg bg-[#FAF9F6] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#151817] animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#ECFCCB] text-[#193B2B]">
                  <Users className="w-5 h-5 text-[#193B2B]" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold">Propose a Community</h3>
              </div>
              <button
                type="button"
                onClick={() => setProposeModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600 mb-5 leading-relaxed font-normal">
              Shape the ecosystem. Proposed circles appear in the directory immediately for fellow cohort members to express interest and join.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Community Name
                </label>
                <input
                  type="text"
                  required
                  value={propName}
                  onChange={(e) => setPropName(e.target.value)}
                  placeholder="e.g. Accra Creative Founders or Solo Parents Reset"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Primary Category
                </label>
                <select
                  value={propCategory}
                  onChange={(e) => setPropCategory(e.target.value as CommunityCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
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
                  Why is this group needed? (Description & Cadence)
                </label>
                <textarea
                  required
                  rows={3}
                  value={propRationale}
                  onChange={(e) => setPropRationale(e.target.value)}
                  placeholder="Explain who this is for, what conversations you'll have, and proposed rhythm (e.g. Fortnightly virtual check-in)."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setProposeModalOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingProposal}
                className="w-2/3 py-3 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {submittingProposal ? 'Publishing...' : 'Publish Proposal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE GATHERING MODAL */}
      {createGatheringOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleCreateGatheringSubmit}
            className="w-full max-w-xl bg-[#FAF9F6] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#151817] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#ECFCCB] text-[#193B2B]">
                  <CalendarPlus className="w-5 h-5 text-[#193B2B]" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold">Host a Gathering</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateGatheringOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600 mb-5 leading-relaxed font-normal">
              Convene a virtual circle or a local in-person walk. You can save as a Draft or Publish immediately for attendees.
            </p>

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
                    <option value="virtual">Virtual (Online Link)</option>
                    <option value="in_person">In-Person (Physical Venue)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Related Category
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
                  Location or Room Description
                </label>
                <input
                  type="text"
                  required
                  value={newGathLocation}
                  onChange={(e) => setNewGathLocation(e.target.value)}
                  placeholder={newGathType === 'virtual' ? 'e.g. Google Meet Cohort Lounge' : 'e.g. Lekki Phase 1 Waterfront or Accra Mall Garden'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              {newGathType === 'virtual' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Meeting URL (Zoom / Google Meet)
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
                  Description & Agenda
                </label>
                <textarea
                  required
                  rows={3}
                  value={newGathDescription}
                  onChange={(e) => setNewGathDescription(e.target.value)}
                  placeholder="What will attendees experience? Any preparation needed?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Max Capacity (Enables Waitlist)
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
                    Publish Status
                  </label>
                  <select
                    value={newGathStatus}
                    onChange={(e) => setNewGathStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                  >
                    <option value="published">Published (Visible to all)</option>
                    <option value="draft">Draft (Review first)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCreateGatheringOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingGathering}
                className="w-2/3 py-3 rounded-xl bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {submittingGathering ? 'Saving...' : 'Save Gathering'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
