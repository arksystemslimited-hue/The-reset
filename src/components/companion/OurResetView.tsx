import React, { useState } from 'react';
import {
  TeamData,
  TeamPriorityItem,
  TeamCharterData,
  AccountabilityCirclePost,
  PriorityStatus,
} from '../../types/companion';
import { TeamCharterModal } from './TeamCharterModal';
import {
  Users,
  FileText,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Heart,
  MessageSquare,
  ShieldCheck,
  Send,
  Sparkles,
} from 'lucide-react';

interface OurResetViewProps {
  userId: string;
  userName: string;
  team: TeamData | null;
  priorities: TeamPriorityItem[];
  charter: TeamCharterData | null;
  circlePosts: AccountabilityCirclePost[];
  onSavePriority: (priority: TeamPriorityItem) => Promise<void>;
  onSaveCharter: (charter: TeamCharterData) => Promise<void>;
  onPostCircleCommitment: (text: string) => Promise<void>;
  onSendEncouragement: (postId: string, text: string) => Promise<void>;
}

export const OurResetView: React.FC<OurResetViewProps> = ({
  userId,
  userName,
  team,
  priorities,
  charter,
  circlePosts,
  onSavePriority,
  onSaveCharter,
  onPostCircleCommitment,
  onSendEncouragement,
}) => {
  const [charterModalOpen, setCharterModalOpen] = useState(false);
  const [newPriorityModalOpen, setNewPriorityModalOpen] = useState(false);

  // New Priority Form
  const [pTitle, setPTitle] = useState('');
  const [pOutcome, setPOutcome] = useState('');
  const [pOwner, setPOwner] = useState(userName || '');
  const [pDue, setPDue] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [pStatus, setPStatus] = useState<PriorityStatus>('not_started');

  // Circle Commitment input
  const [myCommitment, setMyCommitment] = useState('');
  const [encouragementTexts, setEncouragementTexts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const defaultCharter: TeamCharterData = charter || {
    id: 'charter-current',
    teamId: team?.id || 'team-default',
    purpose: 'To foster psychological safety, disciplined execution, and collaborative growth across our 90-day continuity cycle.',
    sharedPriorities: '1. Establish clear team communication cadence\n2. Streamline cross-functional delivery\n3. Protect team focus time and mental well-being',
    lessonsLearned: 'Last quarter highlighted the need for fewer simultaneous priorities and clear action owners.',
    startStopContinue: {
      start: '15-minute asynchronous weekly check-ins',
      stop: 'Ad-hoc urgent requests outside working hours',
      continue: 'Bi-weekly open reflection retrospectives',
      change: 'Shorten status meetings to focused 20-minute blocks',
    },
    workingNorms: 'Psychological safety, transparent roadblocks, zero-shame deadline rescheduling.',
    progressMeasures: 'Completed priority milestones and weekly team health check-in pulse.',
    reviewSchedule: 'Every second Tuesday at 10:00 AM',
    continuityRecovery: 'When a priority slips, the owner flags "Needs support" without penalty. The team collaboratively adjusts dates.',
    lastModifiedBy: 'Team Cohort',
    updatedAt: new Date().toISOString(),
    version: 1,
    revisions: [],
  };

  const handleCreatePriority = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !team) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const priority: TeamPriorityItem = {
        id: 'priority-' + Date.now(),
        teamId: team.id,
        title: pTitle.trim(),
        intendedOutcome: pOutcome.trim(),
        ownerName: pOwner.trim() || 'Team Member',
        ownerId: userId,
        dueDate: pDue,
        status: pStatus,
        lastUpdate: now,
        nextReviewDate: pDue,
      };
      await onSavePriority(priority);
      setNewPriorityModalOpen(false);
      setPTitle('');
      setPOutcome('');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (priority: TeamPriorityItem, newStatus: PriorityStatus) => {
    await onSavePriority({
      ...priority,
      status: newStatus,
      lastUpdate: new Date().toISOString(),
    });
  };

  const handlePostCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myCommitment.trim()) return;
    setSaving(true);
    try {
      await onPostCircleCommitment(myCommitment.trim());
      setMyCommitment('');
    } finally {
      setSaving(false);
    }
  };

  const handleSendCheer = async (postId: string) => {
    const text = encouragementTexts[postId] || 'Cheering you on this week! Solid momentum.';
    await onSendEncouragement(postId, text);
    setEncouragementTexts({ ...encouragementTexts, [postId]: '' });
  };

  const getStatusBadge = (status: PriorityStatus) => {
    switch (status) {
      case 'completed':
        return <span className="px-2.5 py-0.5 rounded-full bg-[#542F3A]/10 text-[#542F3A] text-[10px] font-bold uppercase">Completed</span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase">In Progress</span>;
      case 'needs_support':
        return <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">Needs Support</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold uppercase">Not Started</span>;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-[#C96B4B]">
            Our Reset • Team & Group Workspace
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
            {team?.name || 'Cohort Team Alpha'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
            Cohort Code: <span className="font-mono font-semibold text-stone-800">{team?.cohortCode || 'RESET-Q4-ALPHA'}</span> • Shared 90-day execution and collective charter.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCharterModalOpen(true)}
            type="button"
            className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#542F3A]" />
            <span>Team Charter</span>
          </button>

          <button
            onClick={() => setNewPriorityModalOpen(true)}
            type="button"
            className="px-4 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Team Priority</span>
          </button>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-center gap-3 text-xs text-stone-600">
        <ShieldCheck className="w-4 h-4 text-[#2F5D47] shrink-0" />
        <span>
          <strong>Shared Work Only:</strong> Team workspaces display collective priorities and voluntarily shared commitments. Your private goals, finances, journals, and health reflections are completely inaccessible to other members.
        </span>
      </div>

      {/* 3 to 5 Shared Team Priorities */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#151817]">
              Shared 90-Day Priorities ({priorities.length}/5)
            </h3>
            <p className="text-xs text-stone-500 font-normal">
              High-impact collective outcomes owned by named team members.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {priorities.map((pri) => (
            <div
              key={pri.id}
              className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 hover:border-stone-300 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {getStatusBadge(pri.status)}
                    <span className="text-[11px] font-semibold text-stone-500">
                      Owner: <strong className="text-stone-900">{pri.ownerName}</strong>
                    </span>
                  </div>
                  <h4 className="font-serif text-base sm:text-lg font-bold text-[#151817]">
                    {pri.title}
                  </h4>
                  {pri.intendedOutcome && (
                    <p className="text-xs text-stone-600 mt-1">
                      <strong className="text-stone-700">Outcome:</strong> {pri.intendedOutcome}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-stone-500 shrink-0">
                  <Calendar className="w-3.5 h-3.5 text-[#542F3A]" />
                  <span className="font-mono">
                    {pri.dueDate ? new Date(pri.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Flexible'}
                  </span>
                </div>
              </div>

              {/* Status Switcher Bar */}
              <div className="pt-2 border-t border-stone-200/60 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                  Update Status:
                </span>
                <div className="flex items-center gap-1.5">
                  {(['not_started', 'in_progress', 'needs_support', 'completed'] as PriorityStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleUpdateStatus(pri, st)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold capitalize transition-all cursor-pointer ${
                        pri.status === st
                          ? 'bg-[#542F3A] text-white shadow-2xs'
                          : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {priorities.length === 0 && (
            <div className="p-6 text-center border border-dashed border-stone-300 rounded-2xl">
              <p className="text-xs text-stone-500 italic mb-2">No team priorities established yet.</p>
              <button
                onClick={() => setNewPriorityModalOpen(true)}
                type="button"
                className="px-4 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors shadow-sm"
              >
                Create First Priority
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Accountability Circles Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#542F3A]" />
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">
                Accountability Circle (5–7 Members)
              </h3>
            </div>
            <p className="text-xs text-stone-500 font-normal mt-0.5">
              Voluntary weekly commitments, mutual check-ins, and affirmations without competitive rankings.
            </p>
          </div>

          <div className="text-xs text-stone-500 bg-[#F7F2EA] px-3 py-1.5 rounded-xl border border-stone-200/70">
            Next Circle Sync: <strong className="text-[#542F3A]">Thursdays • 4:00 PM</strong>
          </div>
        </div>

        {/* Post Voluntary Commitment */}
        <form onSubmit={handlePostCommitment} className="p-4 rounded-2xl bg-[#F7F2EA] border border-stone-200/80 space-y-2.5">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600">
            Share this week&apos;s voluntary commitment with your circle:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={myCommitment}
              onChange={(e) => setMyCommitment(e.target.value)}
              placeholder="e.g. Completing draft of budget audit by Wednesday"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-[#C96B4B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#B05537] flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors shadow-2xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>
        </form>

        {/* Circle Posts Feed */}
        <div className="space-y-3">
          {circlePosts.map((post) => (
            <div key={post.id} className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#542F3A] text-white text-xs font-bold flex items-center justify-center">
                    {post.userName.charAt(0)}
                  </div>
                  <span className="font-semibold text-xs text-stone-900">{post.userName}</span>
                </div>
                <span className="text-[10px] text-stone-400 font-mono">
                  {new Date(post.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-stone-800 leading-relaxed font-normal bg-stone-50 p-3 rounded-xl border border-stone-100">
                &ldquo;{post.commitmentText}&rdquo;
              </p>

              {/* Encouragements */}
              <div className="space-y-1.5">
                {post.encouragements?.map((enc, i) => (
                  <div key={i} className="text-[11px] text-stone-600 flex items-center gap-1.5 pl-2">
                    <Heart className="w-3 h-3 text-[#D4AF37] fill-current" />
                    <span><strong className="text-stone-800">{enc.fromName}:</strong> {enc.text}</span>
                  </div>
                ))}
              </div>

              {/* Cheer Button */}
              <div className="pt-2 border-t border-stone-100 flex items-center gap-2">
                <input
                  type="text"
                  value={encouragementTexts[post.id] || ''}
                  onChange={(e) => setEncouragementTexts({ ...encouragementTexts, [post.id]: e.target.value })}
                  placeholder="Send quick word of encouragement..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs bg-[#FAF8F5]"
                />
                <button
                  type="button"
                  onClick={() => handleSendCheer(post.id)}
                  className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Cheer</span>
                </button>
              </div>
            </div>
          ))}

          {circlePosts.length === 0 && (
            <p className="text-xs text-stone-400 italic text-center py-3">
              No circle commitments shared yet this week. Be the first to share one!
            </p>
          )}
        </div>
      </div>

      {/* TEAM CHARTER MODAL */}
      <TeamCharterModal
        isOpen={charterModalOpen}
        onClose={() => setCharterModalOpen(false)}
        charter={defaultCharter}
        teamName={team?.name || 'Cohort Team Alpha'}
        authorName={userName}
        onSaveCharter={onSaveCharter}
      />

      {/* NEW PRIORITY MODAL */}
      {newPriorityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleCreatePriority}
            className="w-full max-w-md bg-[#FAF8F5] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#151817]"
          >
            <h3 className="font-serif text-2xl font-bold mb-1">Add Team Priority</h3>
            <p className="text-xs text-stone-500 mb-4 font-normal">
              Define one of your 3 to 5 shared 90-day team priorities.
            </p>

            <div className="space-y-3.5 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Priority Description
                </label>
                <input
                  type="text"
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="e.g. Launch new partner onboarding portal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Intended Outcome
                </label>
                <textarea
                  rows={2}
                  value={pOutcome}
                  onChange={(e) => setPOutcome(e.target.value)}
                  placeholder="e.g. Reduces partner cycle time from 10 days to 2 days"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Action Owner
                  </label>
                  <input
                    type="text"
                    required
                    value={pOwner}
                    onChange={(e) => setPOwner(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Target Due Date
                  </label>
                  <input
                    type="date"
                    value={pDue}
                    onChange={(e) => setPDue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setNewPriorityModalOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer transition-colors"
              >
                {saving ? 'Saving...' : 'Add Priority'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
