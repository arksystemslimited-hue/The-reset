import React, { useState } from 'react';
import {
  Users,
  Search,
  Download,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Mail,
  MessageCircle,
  Layers,
  Calendar,
  BookOpen,
  Plus,
  Edit3,
  Trash2,
  X,
  Save,
  Loader2,
  ChevronDown,
  ChevronUp,
  Lock,
} from 'lucide-react';
import {
  UserProfileData,
  UserLifecycleStatus,
  EnrolmentStatus,
  ProgrammeTrack,
  GatheringItem,
  GatheringType,
  GatheringStatus,
  CommonsResourceItem,
  CommunityCategory,
} from '../types/companion';
import {
  AdminTeamOverview,
  adminUpdateMyResetUser,
  saveAdminGathering,
  deleteAdminGathering,
  deleteAdminCommonsResource,
} from '../services/adminCompanionService';

interface AdminMyResetSectionProps {
  users: UserProfileData[];
  teamsOverview: AdminTeamOverview[];
  gatherings: GatheringItem[];
  commonsResources: CommonsResourceItem[];
  cloudSynced: boolean;
  isConnectingGoogle: boolean;
  isLoading: boolean;
  authorizedAdminEmail: string;
  currentAdminEmail: string;
  onConnectGoogleSync: () => void;
  onRefresh: () => void;
  onNavigateCompanion?: () => void;
  onNotify: (msg: string) => void;
}

type MyResetSubTab = 'users' | 'teams' | 'gatherings' | 'commons';

const GATHERING_CATEGORIES: Array<CommunityCategory | 'General Cohort'> = [
  'General Cohort',
  'Growth Circle',
  'Builders & Entrepreneurs',
  'Leadership & Impact',
  'Life Beyond Work',
  'Well-Being & Health',
  'Financial Freedom',
];

export const AdminMyResetSection: React.FC<AdminMyResetSectionProps> = ({
  users,
  teamsOverview,
  gatherings,
  commonsResources,
  cloudSynced,
  isConnectingGoogle,
  isLoading,
  authorizedAdminEmail,
  currentAdminEmail,
  onConnectGoogleSync,
  onRefresh,
  onNavigateCompanion,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<MyResetSubTab>('users');

  // Users filters & modal
  const [userSearch, setUserSearch] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | 'individual' | 'team'>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfileData | null>(null);
  const [editTrack, setEditTrack] = useState<ProgrammeTrack>('individual');
  const [editCohort, setEditCohort] = useState('');
  const [editMembershipStatus, setEditMembershipStatus] =
    useState<UserLifecycleStatus>('community_participant');
  const [editEnrolmentStatus, setEditEnrolmentStatus] =
    useState<EnrolmentStatus>('FREE_MEMBER');
  const [editCommunityAccess, setEditCommunityAccess] = useState(true);
  const [editResetRemaining, setEditResetRemaining] = useState(0);
  const [editTeamId, setEditTeamId] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  // Teams expand state
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(
    teamsOverview[0]?.team.id || null
  );

  // Gatherings modal state
  const [gatheringModalOpen, setGatheringModalOpen] = useState(false);
  const [editingGathering, setEditingGathering] = useState<GatheringItem | null>(null);
  const [gTitle, setGTitle] = useState('');
  const [gType, setGType] = useState<GatheringType>('virtual');
  const [gDate, setGDate] = useState('');
  const [gTime, setGTime] = useState('18:00 - 19:30');
  const [gTimezone, setGTimezone] = useState('EAT (UTC+3)');
  const [gLocation, setGLocation] = useState('');
  const [gVirtualLink, setGVirtualLink] = useState('');
  const [gHostName, setGHostName] = useState('The Reset Facilitators');
  const [gHostRole, setGHostRole] = useState('Community Host');
  const [gCategory, setGCategory] = useState<CommunityCategory | 'General Cohort'>('General Cohort');
  const [gCapacity, setGCapacity] = useState('60');
  const [gStatus, setGStatus] = useState<GatheringStatus>('published');
  const [gDescription, setGDescription] = useState('');
  const [savingGathering, setSavingGathering] = useState(false);

  // Commons search & filter
  const [commonsSearch, setCommonsSearch] = useState('');
  const [commonsTypeFilter, setCommonsTypeFilter] = useState<'all' | 'watch' | 'listen' | 'read' | 'explore'>('all');

  // KPI computations
  const onboardedCount = users.filter((u) => u.onboardingComplete).length;
  const individualCount = users.filter((u) => u.track !== 'team').length;
  const teamCount = users.filter((u) => u.track === 'team').length;
  const annualMemberUsers = users.filter((u) => u.membershipStatus === 'annual_member').length;
  const emailReminderUsers = users.filter((u) => u.emailReminders).length;
  const whatsappReminderUsers = users.filter((u) => u.whatsappReminders).length;

  const totalGoals = users.reduce((sum, u) => sum + (u.activityStats?.goalsCount || 0), 0);
  const completedSteps = users.reduce(
    (sum, u) => sum + (u.activityStats?.completedActionsCount || 0),
    0
  );
  const totalReviews = users.reduce((sum, u) => sum + (u.activityStats?.reviewsCount || 0), 0);

  const openManageUser = (u: UserProfileData) => {
    setSelectedUser(u);
    setEditTrack(u.track || 'individual');
    setEditCohort(u.cohort || 'Current Cohort');
    setEditMembershipStatus(u.membershipStatus || 'community_participant');
    setEditEnrolmentStatus(u.enrolmentStatus || 'FREE_MEMBER');
    setEditCommunityAccess(u.communityAccessActive !== false);
    setEditResetRemaining(u.entitlements?.thirtyDayResetRemaining ?? (u.membershipStatus === 'annual_member' ? 1 : 0));
    setEditTeamId(u.teamId || '');
  };

  const handleSaveUserChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSavingUser(true);
    try {
      const nowIso = new Date().toISOString();
      const isAnnual = editMembershipStatus === 'annual_member';
      await adminUpdateMyResetUser(
        selectedUser.userId,
        {
          track: editTrack,
          cohort: editCohort.trim() || 'Current Cohort',
          membershipStatus: editMembershipStatus,
          enrolmentStatus: editEnrolmentStatus,
          communityAccessActive: editCommunityAccess,
          teamId: editTeamId.trim() || undefined,
          membershipStartDate: isAnnual
            ? selectedUser.membershipStartDate || nowIso
            : selectedUser.membershipStartDate || null,
          membershipExpiryDate: isAnnual
            ? selectedUser.membershipExpiryDate ||
              new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
            : selectedUser.membershipExpiryDate || null,
          entitlements: {
            thirtyDayResetRemaining: Number(editResetRemaining) || 0,
            myResetTier: isAnnual ? 'annual_member' : 'introductory',
            specialistDiscountEligible: isAnnual,
          },
        },
        currentAdminEmail
      );
      onNotify(`Updated MyReset profile for ${selectedUser.displayName || selectedUser.email}.`);
      setSelectedUser(null);
      onRefresh();
    } catch (err: any) {
      onNotify(err?.message || 'Could not update user profile.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleExportUsersCsv = () => {
    const headers =
      'UserID,DisplayName,Email,Track,Cohort,MembershipStatus,EnrolmentStatus,Onboarded,EmailReminders,WhatsAppReminders,WhatsAppPhone,Goals,CompletedSteps,WeeklyReviews,LastActiveAt\r\n';
    const rows = users
      .map((u) => {
        const stats = u.activityStats;
        return `"${u.userId}","${(u.displayName || '').replace(/"/g, '""')}","${(u.email || '').replace(/"/g, '""')}","${u.track || 'individual'}","${(u.cohort || '').replace(/"/g, '""')}","${u.membershipStatus || 'community_participant'}","${u.enrolmentStatus || 'FREE_MEMBER'}","${u.onboardingComplete ? 'Yes' : 'No'}","${u.emailReminders ? 'Yes' : 'No'}","${u.whatsappReminders ? 'Yes' : 'No'}","${(u.whatsappPhone || '').replace(/"/g, '""')}","${stats?.goalsCount ?? 0}","${stats?.completedActionsCount ?? 0}","${stats?.reviewsCount ?? 0}","${u.lastActiveAt || u.updatedAt || ''}"`;
      })
      .join('\r\n');
    const blob = new Blob([headers + rows + '\r\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'the_reset_myreset_users.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const openGatheringModal = (item?: GatheringItem) => {
    if (item) {
      setEditingGathering(item);
      setGTitle(item.title);
      setGType(item.type);
      setGDate(item.date);
      setGTime(item.time);
      setGTimezone(item.timezone || 'EAT (UTC+3)');
      setGLocation(item.location);
      setGVirtualLink(item.virtualLink || '');
      setGHostName(item.hostName || 'The Reset Facilitators');
      setGHostRole(item.hostRole || 'Community Host');
      setGCategory(item.category || 'General Cohort');
      setGCapacity(item.maxCapacity ? String(item.maxCapacity) : '60');
      setGStatus(item.status || 'published');
      setGDescription(item.description || '');
    } else {
      setEditingGathering(null);
      setGTitle('');
      setGType('virtual');
      setGDate(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
      setGTime('18:00 - 19:30');
      setGTimezone('EAT (UTC+3)');
      setGLocation('Google Meet Cohort Room');
      setGVirtualLink('https://meet.google.com/');
      setGHostName('The Reset Facilitators');
      setGHostRole('Community Host');
      setGCategory('General Cohort');
      setGCapacity('60');
      setGStatus('published');
      setGDescription('');
    }
    setGatheringModalOpen(true);
  };

  const handleSaveGatheringSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gTitle.trim() || !gDate || !gLocation.trim()) return;
    setSavingGathering(true);
    try {
      await saveAdminGathering(
        {
          id: editingGathering?.id,
          title: gTitle,
          type: gType,
          date: gDate,
          time: gTime,
          timezone: gTimezone,
          location: gLocation,
          virtualLink: gVirtualLink || undefined,
          hostName: gHostName,
          hostRole: gHostRole,
          category: gCategory,
          maxCapacity: gCapacity ? parseInt(gCapacity, 10) : undefined,
          status: gStatus,
          description: gDescription,
        },
        currentAdminEmail
      );
      onNotify(
        editingGathering
          ? `Updated gathering "${gTitle}".`
          : `Created new gathering "${gTitle}".`
      );
      setGatheringModalOpen(false);
      onRefresh();
    } catch (err: any) {
      onNotify(err?.message || 'Could not save gathering.');
    } finally {
      setSavingGathering(false);
    }
  };

  const handleToggleGatheringStatus = async (item: GatheringItem) => {
    const nextStatus: GatheringStatus =
      item.status === 'published' ? 'cancelled' : 'published';
    try {
      await saveAdminGathering({ ...item, status: nextStatus }, currentAdminEmail);
      onNotify(`Gathering "${item.title}" marked as ${nextStatus}.`);
      onRefresh();
    } catch (err: any) {
      onNotify(err?.message || 'Failed to update gathering status.');
    }
  };

  const handleDeleteGathering = async (item: GatheringItem) => {
    if (!window.confirm(`Delete gathering "${item.title}" permanently?`)) return;
    try {
      await deleteAdminGathering(item.id, currentAdminEmail);
      onNotify(`Deleted gathering "${item.title}".`);
      onRefresh();
    } catch (err: any) {
      onNotify(err?.message || 'Failed to delete gathering.');
    }
  };

  const handleDeleteResource = async (res: CommonsResourceItem) => {
    if (!window.confirm(`Remove "${res.title}" from The Commons library?`)) return;
    try {
      await deleteAdminCommonsResource(res.id, currentAdminEmail);
      onNotify(`Removed "${res.title}" from The Commons.`);
      onRefresh();
    } catch (err: any) {
      onNotify(err?.message || 'Failed to remove Commons resource.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (u.displayName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.cohort || '').toLowerCase().includes(q) ||
      (u.interestArea || '').toLowerCase().includes(q) ||
      (u.userId || '').toLowerCase().includes(q);
    const matchesTrack = trackFilter === 'all' || (u.track || 'individual') === trackFilter;
    const statusVal = u.membershipStatus || 'community_participant';
    const matchesTier = tierFilter === 'all' || statusVal === tierFilter;
    return matchesSearch && matchesTrack && matchesTier;
  });

  const filteredCommons = commonsResources.filter((r) => {
    const q = commonsSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      r.title.toLowerCase().includes(q) ||
      (r.submittedByName || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q);
    const matchesType = commonsTypeFilter === 'all' || r.type === commonsTypeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#C96B4B]">
              MyReset Companion Platform
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F7F2EA] text-[#542F3A] border border-[#D8B985]">
              <Lock className="w-2.5 h-2.5" />
              Private Journals Protected
            </span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">
            MyReset App, Users &amp; Community Oversight
          </h2>
          <p className="text-xs text-stone-600 mt-0.5 max-w-2xl">
            Monitor participant onboarding, membership tiers, reminder channels, Our Reset cohorts, upcoming gatherings, and The Commons library while keeping personal weekly journal entries private.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportUsersCsv}
            disabled={users.length === 0}
            className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Users</span>
          </button>
          {onNavigateCompanion && (
            <button
              type="button"
              onClick={onNavigateCompanion}
              className="px-4 py-2 rounded-xl bg-[#542F3A] hover:bg-[#3E212A] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <span>Open MyReset App</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#E9BBA7]" />
            </button>
          )}
        </div>
      </div>

      {/* Google Sync Reminder when in Passcode-Only mode */}
      {!cloudSynced && (
        <div className="bg-[#542F3A] text-white rounded-2xl p-4 sm:p-5 border border-[#3E222A] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#E9BBA7] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-sm text-white">
                Connect Google Admin Sync for Live MyReset App Users &amp; Teams
              </p>
              <p className="text-white/80 mt-0.5">
                Cross-device participant profiles (<span className="font-mono text-[#E9BBA7]">/users</span>) and Our Reset teams (<span className="font-mono text-[#E9BBA7]">/teams</span>) require verified Google Sign-In as{' '}
                <span className="font-mono text-[#E9BBA7]">{authorizedAdminEmail}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onConnectGoogleSync}
            disabled={isConnectingGoogle}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isConnectingGoogle ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Connecting...</span>
              </>
            ) : (
              <span>Sync with Google Account</span>
            )}
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            MyReset App Accounts
          </span>
          <p className="font-serif text-3xl font-bold text-[#542F3A] tabular-nums">
            {users.length}
          </p>
          <span className="text-xs text-stone-500 mt-1 block">
            {onboardedCount} onboarded · {individualCount} individual / {teamCount} team
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            App Annual Members
          </span>
          <p className="font-serif text-3xl font-bold text-[#C96B4B] tabular-nums">
            {annualMemberUsers}
          </p>
          <span className="text-xs text-stone-500 mt-1 block">
            {users.length - annualMemberUsers} exploring free community tier
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            Active Reminder Opt-Ins
          </span>
          <p className="font-serif text-3xl font-bold text-stone-900 tabular-nums">
            {emailReminderUsers + whatsappReminderUsers}
          </p>
          <span className="text-xs text-stone-500 mt-1 block">
            {emailReminderUsers} email · {whatsappReminderUsers} WhatsApp
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
            Workspace Activity (Counts)
          </span>
          <p className="font-serif text-3xl font-bold text-[#542F3A] tabular-nums">
            {completedSteps}
          </p>
          <span className="text-xs text-stone-500 mt-1 block">
            steps done · {totalGoals} goals · {totalReviews} reviews
          </span>
        </div>
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-stone-200 shadow-xs">
        <button
          type="button"
          onClick={() => setSubTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
            subTab === 'users'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-600 hover:bg-[#F7F2EA] hover:text-[#542F3A]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Users &amp; Activity ({users.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('teams')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
            subTab === 'teams'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-600 hover:bg-[#F7F2EA] hover:text-[#542F3A]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Teams &amp; Our Reset ({teamsOverview.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('gatherings')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
            subTab === 'gatherings'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-600 hover:bg-[#F7F2EA] hover:text-[#542F3A]'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Gatherings &amp; Events ({gatherings.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('commons')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
            subTab === 'commons'
              ? 'bg-[#542F3A] text-white shadow-xs'
              : 'text-stone-600 hover:bg-[#F7F2EA] hover:text-[#542F3A]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>The Commons Library ({commonsResources.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* SUB-TAB 1: MYRESET USERS & ACTIVITY                       */}
      {/* ========================================================= */}
      {subTab === 'users' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#542F3A]">
                MyReset App Users Directory
              </h3>
              <p className="text-xs text-stone-500">
                Showing {filteredUsers.length} of {users.length} authenticated MyReset accounts. Click Manage to inspect preferences or adjust cohort &amp; entitlements.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search name, email, cohort..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-300 w-52 focus:outline-hidden focus:border-[#C96B4B]"
                />
              </div>

              <select
                value={trackFilter}
                onChange={(e) => setTrackFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 bg-white focus:outline-hidden focus:border-[#C96B4B]"
              >
                <option value="all">All Tracks</option>
                <option value="individual">Individual Track</option>
                <option value="team">Team Track</option>
              </select>

              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 bg-white focus:outline-hidden focus:border-[#C96B4B]"
              >
                <option value="all">All Tiers</option>
                <option value="annual_member">Annual Member</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="community_participant">Community Participant</option>
                <option value="membership_expired">Expired</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F2EA] text-[#542F3A] font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Participant</th>
                  <th className="py-3 px-4">Track &amp; Cohort</th>
                  <th className="py-3 px-4">Membership &amp; Entitlement</th>
                  <th className="py-3 px-4">Reminders</th>
                  <th className="py-3 px-4">Progress Counts</th>
                  <th className="py-3 px-4">Last Active</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-stone-500">
                      {cloudSynced
                        ? 'No MyReset App user profiles match the current filters.'
                        : 'Connect Google Admin Sync above to load live MyReset App users from Firestore.'}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const statusVal = u.membershipStatus || 'community_participant';
                    const stats = u.activityStats;
                    const lastSeen = u.lastActiveAt || u.updatedAt || u.createdAt;
                    return (
                      <tr key={u.userId} className="hover:bg-[#FAF9F6] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-stone-900">
                              {u.displayName || u.email?.split('@')[0] || 'Participant'}
                            </span>
                            {!u.onboardingComplete && (
                              <span className="px-1.5 py-0.5 rounded bg-[#FAEDE7] text-[#C96B4B] text-[9px] font-bold uppercase">
                                Setup Pending
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-[11px] text-stone-500">{u.email}</p>
                          <p className="font-mono text-[10px] text-stone-400 truncate max-w-[180px]">
                            UID: {u.userId}
                          </p>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              u.track === 'team'
                                ? 'bg-[#542F3A] text-white'
                                : 'bg-[#F7F2EA] text-[#542F3A] border border-[#D8B985]'
                            }`}
                          >
                            {u.track === 'team' ? 'Team Track' : 'Individual'}
                          </span>
                          <p className="text-[11px] text-stone-600 mt-1">{u.cohort || 'Current Cohort'}</p>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              statusVal === 'annual_member'
                                ? 'bg-[#542F3A] text-white border-[#542F3A]'
                                : statusVal === 'pending_payment'
                                ? 'bg-[#FAEDE7] text-[#C96B4B] border-[#C96B4B]/40'
                                : 'bg-[#F7F2EA] text-[#542F3A] border-[#D8B985]'
                            }`}
                          >
                            {statusVal === 'annual_member'
                              ? 'Annual Member'
                              : statusVal === 'pending_payment'
                              ? 'Pending Payment'
                              : statusVal === 'membership_expired'
                              ? 'Expired'
                              : 'Community Participant'}
                          </span>
                          <p className="text-[10px] text-stone-500 mt-1 font-mono">
                            30-Day Reset: {u.entitlements?.thirtyDayResetRemaining ?? (statusVal === 'annual_member' ? 1 : 0)} left
                          </p>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex flex-col gap-1 text-[11px] text-stone-600">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3 text-[#C96B4B]" />
                              <span>{u.emailReminders ? 'Email On' : 'Email Off'}</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageCircle className="w-3 h-3 text-[#542F3A]" />
                              <span>
                                {u.whatsappReminders
                                  ? u.whatsappPhone || 'WhatsApp On'
                                  : 'WhatsApp Off'}
                              </span>
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          {stats ? (
                            <div className="text-[11px] text-stone-700 space-y-0.5">
                              <p className="font-medium">
                                {stats.goalsCount} goals ({stats.activeGoalsCount} active)
                              </p>
                              <p className="text-stone-500">
                                {stats.completedActionsCount}/{stats.totalActionsCount} steps · {stats.reviewsCount} reviews
                              </p>
                            </div>
                          ) : (
                            <span className="text-[11px] text-stone-400">
                              Awaiting activity sync
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-[11px] text-stone-500 whitespace-nowrap">
                          {lastSeen
                            ? new Date(lastSeen).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '—'}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openManageUser(u)}
                            className="px-3 py-1.5 rounded-lg bg-[#F7F2EA] hover:bg-[#E9BBA7]/40 text-[#542F3A] border border-[#D8B985] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: TEAMS & OUR RESET COHORTS                      */}
      {/* ========================================================= */}
      {subTab === 'teams' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#542F3A]">
              Our Reset Cohorts &amp; Team Workspaces
            </h3>
            <p className="text-xs text-stone-500">
              Visibility into active team cohorts, shared priorities, collaborative charters, and accountability circle commitments.
            </p>
          </div>

          {teamsOverview.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-stone-500">
              No Team / Our Reset workspaces found yet. When participants join or create a team cohort in MyReset, it will appear here.
            </div>
          ) : (
            teamsOverview.map(({ team, priorities, charter, circlePosts }) => {
              const isExpanded = expandedTeamId === team.id;
              const completedPriorities = priorities.filter((p) => p.status === 'completed').length;
              return (
                <div
                  key={team.id}
                  className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTeamId(isExpanded ? null : team.id)}
                    className="w-full p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded bg-[#542F3A] text-white font-mono text-[10px] font-bold">
                          {team.cohortCode || team.id}
                        </span>
                        <span className="text-xs font-semibold text-[#C96B4B]">
                          {team.cohortName || 'Team Cohort'}
                        </span>
                      </div>
                      <h4 className="font-serif text-lg font-bold text-stone-900">
                        {team.name}
                      </h4>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {team.memberNames?.length || 0} listed members · {priorities.length} shared priorities ({completedPriorities} completed) · {circlePosts.length} circle check-ins
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      {charter && (
                        <span className="px-2.5 py-1 rounded-full bg-[#F7F2EA] border border-[#D8B985] text-[#542F3A] text-[10px] font-semibold">
                          Charter v{charter.version}
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-stone-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-stone-500" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-stone-200 p-5 bg-[#FAF9F6] space-y-5 text-xs">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {/* Shared Priorities */}
                        <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-3">
                          <h5 className="font-bold uppercase tracking-wider text-[11px] text-[#542F3A]">
                            Shared Team Priorities ({priorities.length})
                          </h5>
                          {priorities.length === 0 ? (
                            <p className="text-stone-400">No shared priorities recorded yet.</p>
                          ) : (
                            <div className="space-y-2">
                              {priorities.map((p) => (
                                <div
                                  key={p.id}
                                  className="p-3 rounded-lg bg-[#FAF9F6] border border-stone-200/80 flex items-start justify-between gap-3"
                                >
                                  <div>
                                    <p className="font-semibold text-stone-900">{p.title}</p>
                                    <p className="text-[11px] text-stone-500 mt-0.5">
                                      Owner: {p.ownerName} · Due: {p.dueDate || 'TBD'}
                                    </p>
                                  </div>
                                  <span className="px-2 py-0.5 rounded bg-[#FAEDE7] text-[#542F3A] text-[10px] font-semibold capitalize shrink-0">
                                    {p.status.replace('_', ' ')}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Charter & Circle Check-ins */}
                        <div className="space-y-4">
                          <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-2">
                            <h5 className="font-bold uppercase tracking-wider text-[11px] text-[#542F3A]">
                              Team Reset Charter
                            </h5>
                            {charter ? (
                              <div className="space-y-1.5 text-stone-700">
                                <p>
                                  <span className="font-semibold">Purpose: </span>
                                  {charter.purpose}
                                </p>
                                <p className="text-[11px] text-stone-500">
                                  Last modified by {charter.lastModifiedBy} ·{' '}
                                  {new Date(charter.updatedAt).toLocaleDateString('en-GB')}
                                </p>
                              </div>
                            ) : (
                              <p className="text-stone-400">Charter has not been drafted yet.</p>
                            )}
                          </div>

                          <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-2">
                            <h5 className="font-bold uppercase tracking-wider text-[11px] text-[#542F3A]">
                              Recent Accountability Check-Ins ({circlePosts.length})
                            </h5>
                            {circlePosts.length === 0 ? (
                              <p className="text-stone-400">No accountability circle posts yet.</p>
                            ) : (
                              <div className="space-y-2 max-h-48 overflow-y-auto">
                                {circlePosts.slice(0, 5).map((cp) => (
                                  <div
                                    key={cp.id}
                                    className="p-2.5 rounded-lg bg-[#FAF9F6] border border-stone-200/80"
                                  >
                                    <div className="flex items-center justify-between text-[11px]">
                                      <span className="font-semibold text-[#542F3A]">
                                        {cp.userName}
                                      </span>
                                      <span className="text-stone-400">
                                        {cp.encouragements?.length || 0} encouragements
                                      </span>
                                    </div>
                                    <p className="text-stone-700 mt-1">{cp.commitmentText}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 3: GATHERINGS & EVENTS MANAGER                    */}
      {/* ========================================================= */}
      {subTab === 'gatherings' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#542F3A]">
                Community Gatherings &amp; Events
              </h3>
              <p className="text-xs text-stone-500">
                Publish virtual circles or in-person meetups synced directly to MyReset members.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openGatheringModal()}
              className="px-4 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-xs self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Gathering</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gatherings.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-stone-200 bg-[#FAF9F6] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-[#542F3A] text-white font-semibold uppercase tracking-wider text-[10px]">
                      {item.type === 'in_person' ? 'In-Person' : 'Virtual'} · {item.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        item.status === 'published'
                          ? 'bg-[#FAEDE7] text-[#542F3A] border border-[#D8B985]'
                          : item.status === 'cancelled'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h4 className="font-serif text-base font-bold text-stone-900">
                    {item.title}
                  </h4>
                  <p className="text-xs text-stone-600 line-clamp-2">
                    {item.shortSummary || item.description}
                  </p>
                  <div className="text-[11px] text-stone-500 space-y-0.5 pt-1">
                    <p>
                      <strong className="text-stone-700">When:</strong> {item.date} · {item.time} ({item.timezone})
                    </p>
                    <p>
                      <strong className="text-stone-700">Where:</strong> {item.location}
                    </p>
                    <p>
                      <strong className="text-stone-700">RSVPs:</strong> {item.attendeeCount}
                      {item.maxCapacity ? ` / ${item.maxCapacity} seats` : ' confirmed'} · Host: {item.hostName}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleGatheringStatus(item)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 font-semibold text-[11px] cursor-pointer"
                  >
                    {item.status === 'published' ? 'Cancel Event' : 'Re-Publish'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openGatheringModal(item)}
                      className="p-1.5 rounded-lg bg-white border border-stone-300 hover:bg-[#F7F2EA] text-[#542F3A] cursor-pointer"
                      title="Edit gathering"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGathering(item)}
                      className="p-1.5 rounded-lg bg-white border border-stone-300 hover:bg-rose-50 text-stone-500 hover:text-rose-700 cursor-pointer"
                      title="Delete gathering"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 4: THE COMMONS LIBRARY OVERSIGHT                  */}
      {/* ========================================================= */}
      {subTab === 'commons' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#542F3A]">
                The Commons Resource Library
              </h3>
              <p className="text-xs text-stone-500">
                Curated and member-contributed videos, podcasts, books, and operational templates inside MyReset.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  value={commonsSearch}
                  onChange={(e) => setCommonsSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-300 w-48 focus:outline-hidden focus:border-[#C96B4B]"
                />
              </div>

              <select
                value={commonsTypeFilter}
                onChange={(e) => setCommonsTypeFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 bg-white focus:outline-hidden focus:border-[#C96B4B]"
              >
                <option value="all">All Types</option>
                <option value="watch">Watch</option>
                <option value="listen">Listen</option>
                <option value="read">Read</option>
                <option value="explore">Explore</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F2EA] text-[#542F3A] font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Shared By</th>
                  <th className="py-3 px-4 text-center">Saves</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredCommons.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-stone-400">
                      No Commons resources match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredCommons.map((res) => (
                    <tr key={res.id} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-3 px-4 max-w-md">
                        <p className="font-semibold text-stone-900">{res.title}</p>
                        <p className="text-[11px] text-stone-500 truncate">
                          {res.shortDescription}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-[#FAEDE7] text-[#542F3A] text-[10px] font-bold uppercase">
                          {res.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-stone-600">{res.category}</td>
                      <td className="py-3 px-4 text-stone-600">{res.submittedByName}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-[#542F3A]">
                        {res.savedCount}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                        <a
                          href={res.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center p-1.5 text-stone-500 hover:text-[#542F3A] hover:bg-stone-100 rounded-md"
                          title="Open source URL"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(res)}
                          className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-md cursor-pointer"
                          title="Remove resource"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: INSPECT & MANAGE MYRESET USER                      */}
      {/* ========================================================= */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#542F3A] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E9BBA7]">
                  MyReset Participant Record
                </span>
                <h3 className="font-serif text-lg font-bold">
                  {selectedUser.displayName || selectedUser.email}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 text-white/70 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUserChanges} className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Non-sensitive metadata overview */}
              <div className="p-4 rounded-xl bg-[#F7F2EA] border border-[#E9BBA7] space-y-1.5">
                <p>
                  <strong className="text-[#542F3A]">Email:</strong>{' '}
                  <span className="font-mono">{selectedUser.email}</span>
                </p>
                <p>
                  <strong className="text-[#542F3A]">UID:</strong>{' '}
                  <span className="font-mono">{selectedUser.userId}</span>
                </p>
                <p>
                  <strong className="text-[#542F3A]">Reminder Schedule:</strong>{' '}
                  {selectedUser.reminderFrequency || 'weekly'} @ {selectedUser.reminderTime || '08:00'} ({(selectedUser.reminderDays || []).join(', ') || 'Default'})
                </p>
                <p>
                  <strong className="text-[#542F3A]">Interests:</strong>{' '}
                  {(selectedUser.interests || []).join(', ') || selectedUser.interestArea || 'Not specified'}
                </p>
                <p className="text-[11px] text-stone-500 pt-1">
                  Note: Personal weekly reflections and financial/health journal notes remain encrypted to the participant only.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Membership Status
                  </label>
                  <select
                    value={editMembershipStatus}
                    onChange={(e) => setEditMembershipStatus(e.target.value as UserLifecycleStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="community_participant">Community Participant (Free)</option>
                    <option value="pending_payment">Pending Payment</option>
                    <option value="annual_member">Annual Member (Verified)</option>
                    <option value="membership_expired">Membership Expired</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Enrolment Role
                  </label>
                  <select
                    value={editEnrolmentStatus}
                    onChange={(e) => setEditEnrolmentStatus(e.target.value as EnrolmentStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="FREE_MEMBER">Free Member</option>
                    <option value="ENROLLED_INDIVIDUAL">Enrolled Individual</option>
                    <option value="ENROLLED_TEAM">Enrolled Team</option>
                    <option value="FACILITATOR">Facilitator</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Track
                  </label>
                  <select
                    value={editTrack}
                    onChange={(e) => setEditTrack(e.target.value as ProgrammeTrack)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="individual">Individual Track</option>
                    <option value="team">Team / Our Reset Track</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Cohort Label
                  </label>
                  <input
                    type="text"
                    value={editCohort}
                    onChange={(e) => setEditCohort(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    30-Day Reset Entitlements Remaining
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={editResetRemaining}
                    onChange={(e) => setEditResetRemaining(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Assigned Team ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={editTeamId}
                    onChange={(e) => setEditTeamId(e.target.value)}
                    placeholder="team-alpha"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editCommunityAccess}
                  onChange={(e) => setEditCommunityAccess(e.target.checked)}
                  className="rounded border-stone-300 accent-[#C96B4B]"
                />
                <span className="font-medium text-stone-700">
                  Community Access Active (Free entry &amp; circle participation enabled)
                </span>
              </label>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="px-5 py-2 rounded-lg bg-[#C96B4B] hover:bg-[#B05537] text-white font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {savingUser ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CREATE / EDIT GATHERING                            */}
      {/* ========================================================= */}
      {gatheringModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#F7F2EA] border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#542F3A]">
                {editingGathering ? 'Edit Gathering' : 'Create Community Gathering'}
              </h3>
              <button
                type="button"
                onClick={() => setGatheringModalOpen(false)}
                className="p-1.5 text-stone-500 hover:text-stone-800 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGatheringSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={gTitle}
                  onChange={(e) => setGTitle(e.target.value)}
                  placeholder="Monthly Alignment Circle"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Format
                  </label>
                  <select
                    value={gType}
                    onChange={(e) => setGType(e.target.value as GatheringType)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="virtual">Virtual</option>
                    <option value="in_person">In-Person</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={gDate}
                    onChange={(e) => setGDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    required
                    value={gTime}
                    onChange={(e) => setGTime(e.target.value)}
                    placeholder="18:00 - 19:30"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Location / Venue
                  </label>
                  <input
                    type="text"
                    required
                    value={gLocation}
                    onChange={(e) => setGLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Virtual Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={gVirtualLink}
                    onChange={(e) => setGVirtualLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Category
                  </label>
                  <select
                    value={gCategory}
                    onChange={(e) => setGCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  >
                    {GATHERING_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={gCapacity}
                    onChange={(e) => setGCapacity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Status
                  </label>
                  <select
                    value={gStatus}
                    onChange={(e) => setGStatus(e.target.value as GatheringStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Host Name
                  </label>
                  <input
                    type="text"
                    value={gHostName}
                    onChange={(e) => setGHostName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Timezone
                  </label>
                  <input
                    type="text"
                    value={gTimezone}
                    onChange={(e) => setGTimezone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={gDescription}
                  onChange={(e) => setGDescription(e.target.value)}
                  placeholder="Describe the session focus, breakout format, and takeaways..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300"
                />
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGatheringModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingGathering}
                  className="px-5 py-2 rounded-lg bg-[#C96B4B] hover:bg-[#B05537] text-white font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {savingGathering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Gathering</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
