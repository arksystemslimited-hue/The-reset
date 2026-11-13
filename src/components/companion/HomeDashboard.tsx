import React from 'react';
import {
  PersonalActionItem,
  PersonalGoalItem,
  UserProfileData,
} from '../../types/companion';
import { MyNextStepCard } from './MyNextStepCard';
import gatheringSalonImg from '../../assets/images/gatherings_african_community_salon_1793616419976.jpg';
import commonsLearningImg from '../../assets/images/commons_african_learning_space_1793616420580.jpg';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  LifeBuoy,
  Target,
  Bell,
  Check,
  Plus,
} from 'lucide-react';

interface HomeDashboardProps {
  profile: UserProfileData;
  activeNextAction: PersonalActionItem | null;
  upcomingActions: PersonalActionItem[];
  goals: PersonalGoalItem[];
  onCompleteAction: (actionId: string) => Promise<void>;
  onRescheduleAction: (actionId: string, newDate: string) => Promise<void>;
  onMakeSmaller: (actionId: string, newTitle: string) => Promise<void>;
  onRecordHelp: (actionId: string, note: string) => Promise<void>;
  onOpenRecovery: () => void;
  onNavigateTab: (tab: string) => void;
  onAddNewAction: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  activeNextAction,
  upcomingActions,
  goals,
  onCompleteAction,
  onRescheduleAction,
  onMakeSmaller,
  onRecordHelp,
  onOpenRecovery,
  onNavigateTab,
  onAddNewAction,
}) => {
  // Calculate weekly actions summary
  const completedCount = upcomingActions.filter((a) => a.completed).length + (activeNextAction?.completed ? 1 : 0);
  const totalCount = upcomingActions.length + (activeNextAction ? 1 : 0);
  const activeGoals = goals.filter((g) => g.status === 'active');

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Welcome & Stage Banner - Deep Reset Merlot High-Contrast Focus Card */}
      <div className="bg-[#542F3A] text-[#F7F2EA] rounded-3xl p-6 sm:p-8 border border-[#3E212A] shadow-lg relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E9BBA7] font-display">
              My Reset
            </span>
            <span className="text-[#E9BBA7]/40">•</span>
            <span className="text-xs text-[#F7F2EA]/80 font-medium">
              Hello, {profile.displayName || 'Friend'}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#F7F2EA] tracking-tight">
            Your growth, in motion.
          </h2>
          <p className="text-xs sm:text-sm text-[#E9BBA7]/90 mt-1.5 font-normal max-w-xl">
            A space for becoming. Small intentional steps, deep alignment, and meaningful progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <div className="px-3.5 py-2 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20 text-xs font-semibold text-[#F7F2EA] flex items-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#D8B985]"></span>
            <span className="text-[11px] uppercase tracking-wider text-[#F7F2EA] font-bold">
              {profile.membershipStatus === 'annual_member'
                ? 'Annual Member'
                : profile.membershipStatus === 'pending_payment'
                ? 'Verification Pending'
                : 'Free Community Access'}
            </span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[#3E212A] border border-[#E9BBA7]/20 text-xs font-semibold text-[#F7F2EA] flex items-center gap-2.5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#C96B4B]"></span>
            <span className="text-[11px] uppercase tracking-wider text-[#E9BBA7] font-bold">Stage 1: REFLECT &amp; REBUILD</span>
          </div>
        </div>
      </div>

      {/* Flagship: MY NEXT STEP Card */}
      <MyNextStepCard
        action={activeNextAction}
        goals={goals}
        profile={profile}
        onCompleteAction={onCompleteAction}
        onRescheduleAction={onRescheduleAction}
        onMakeSmaller={onMakeSmaller}
        onRecordHelp={onRecordHelp}
        onOpenRecovery={onOpenRecovery}
        onAddNewAction={onAddNewAction}
      />

      {/* Recovery Flow Quick Link Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2D9C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#542F3A] text-[#F7F2EA] shrink-0">
            <LifeBuoy className="w-5 h-5 text-[#E9BBA7]" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#542F3A]">
              Fell behind or feeling resistance?
            </p>
            <p className="text-[11px] sm:text-xs text-[#54504B] font-normal">
              Activate the non-judgmental Reset recovery flow to shrink or pause without penalty.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenRecovery}
          type="button"
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-2xs cursor-pointer"
        >
          Open Recovery Flow
        </button>
      </div>

      {/* Secondary Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Weekly Rhythm & Upcoming Actions */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#542F3A]" />
                <h4 className="font-serif text-lg font-bold text-[#542F3A]">Weekly Rhythm</h4>
              </div>
              <span className="text-[11px] font-semibold text-[#54504B] tabular-nums">
                {completedCount} of {totalCount} actions completed
              </span>
            </div>

            <p className="text-xs text-[#54504B] mb-4 font-normal">
              Upcoming actions queued for this week:
            </p>

            <div className="space-y-2 mb-4">
              {upcomingActions.slice(0, 3).map((act) => (
                <div
                  key={act.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                    act.completed
                      ? 'border-stone-200 bg-stone-50/70 text-stone-400 line-through'
                      : 'border-[#E2D9C8] bg-[#F7F2EA] text-[#292725]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onCompleteAction(act.id)}
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                        act.completed
                          ? 'border-[#C96B4B] bg-[#C96B4B] text-white'
                          : 'border-stone-300 hover:border-[#C96B4B]'
                      }`}
                    >
                      {act.completed && <Check className="w-2.5 h-2.5" />}
                    </button>
                    <span className="text-xs font-medium truncate">{act.title}</span>
                  </div>
                  <span className="text-[10px] text-stone-500 font-mono shrink-0">
                    {act.dueDate ? new Date(act.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Flexible'}
                  </span>
                </div>
              ))}

              {upcomingActions.length === 0 && (
                <p className="text-xs text-stone-400 italic py-2">No other upcoming actions queued.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('plan')}
            type="button"
            className="pt-3 border-t border-stone-100 text-xs font-semibold text-[#542F3A] hover:text-[#C96B4B] flex items-center gap-1.5 cursor-pointer"
          >
            <span>View All Personal Actions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 90-Day Goals & Next Weekly Review */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E2D9C8] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#542F3A]" />
                <h4 className="font-serif text-lg font-bold text-[#542F3A]">90-Day Focus</h4>
              </div>
              <button
                onClick={() => onNavigateTab('plan')}
                type="button"
                className="text-xs font-semibold text-[#C96B4B] hover:text-[#B05537] cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Goal</span>
              </button>
            </div>

            <div className="space-y-3 mb-5">
              {activeGoals.slice(0, 2).map((goal) => (
                <div key={goal.id} className="p-3.5 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8]">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[#292725] truncate max-w-[200px]">{goal.title}</span>
                    <span className="font-mono text-[11px] text-[#54504B]">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-[#E2D9C8] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#C96B4B] h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(5, goal.progress))}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-[#54504B] mt-1.5">{goal.category}</p>
                </div>
              ))}

              {activeGoals.length === 0 && (
                <p className="text-xs text-stone-400 italic py-2">No active 90-day goals set yet.</p>
              )}
            </div>

            {/* Next Weekly Review Card */}
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#542F3A]" />
                <div>
                  <p className="text-xs font-semibold text-stone-900">Next Weekly Review</p>
                  <p className="text-[10px] text-stone-500">Every Sunday • 3-5 gentle minutes</p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('plan')}
                type="button"
                className="px-3 py-1.5 rounded-lg bg-[#C96B4B] text-white text-[11px] font-bold hover:bg-[#B05537] transition-colors cursor-pointer shadow-2xs"
              >
                Review
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span className="flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-stone-400" />
              <span>Reminders: {profile.reminderFrequency || 'weekdays'}</span>
            </span>
            <button
              onClick={() => onNavigateTab('profile')}
              type="button"
              className="text-[#C96B4B] font-semibold hover:underline cursor-pointer"
            >
              Adjust
            </button>
          </div>
        </div>
      </div>

      {/* Community & Commons Spotlight Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Upcoming Gathering Card */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#542F3A] bg-[#E9BBA7]/30 border border-[#E9BBA7]/60 px-2 py-0.5 rounded-md">
                Upcoming Gathering
              </span>
              <span className="text-xs text-stone-500 font-medium">Sun, 8 Nov · 18:00 WAT</span>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden mb-3 bg-stone-100">
              <img
                src={gatheringSalonImg}
                alt="Monthly alignment circle"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>

            <h4 className="font-serif text-base sm:text-lg font-bold text-[#542F3A] leading-snug mb-1">
              The Reset Monthly Alignment Circle
            </h4>
            <p className="text-xs text-stone-600 line-clamp-2">
              Cohort-wide virtual gathering to celebrate stage breakthroughs and reset off-track micro-actions with peer accountability partners.
            </p>
          </div>

          <div className="pt-3 border-t border-stone-100 mt-3 flex items-center justify-between">
            <span className="text-[11px] text-stone-500">Virtual Room (Google Meet)</span>
            <button
              onClick={() => onNavigateTab('community')}
              type="button"
              className="text-xs font-bold text-[#C96B4B] hover:text-[#B05537] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>RSVP &amp; Details</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C96B4B]" />
            </button>
          </div>
        </div>

        {/* Featured Commons Resource Recommendation */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#542F3A] bg-[#542F3A]/10 border border-[#542F3A]/15 px-2 py-0.5 rounded-md">
                From The Commons
              </span>
              <span className="text-xs text-stone-500 font-medium">Recommended for REFLECT</span>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden mb-3 bg-stone-100">
              <img
                src={commonsLearningImg}
                alt="The Art of Slowing Down"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>

            <h4 className="font-serif text-base sm:text-lg font-bold text-[#542F3A] leading-snug mb-1">
              The Art of Slowing Down in a Fast World
            </h4>
            <p className="text-xs text-stone-600 line-clamp-2">
              Carl Honoré explains why intentional pace unlocks deeper clarity and emotional stamina during personal resets.
            </p>
          </div>

          <div className="pt-3 border-t border-stone-100 mt-3 flex items-center justify-between">
            <span className="text-[11px] text-stone-500">18 min Video Talk</span>
            <button
              onClick={() => onNavigateTab('community')}
              type="button"
              className="text-xs font-bold text-[#C96B4B] hover:text-[#B05537] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explore The Commons</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C96B4B]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

