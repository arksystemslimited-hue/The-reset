import React from 'react';
import {
  PersonalActionItem,
  PersonalGoalItem,
  UserProfileData,
} from '../../types/companion';
import { MyNextStepCard } from './MyNextStepCard';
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
      {/* Welcome & Stage Banner */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-stone-200/90 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#193B2B]">
              My Reset
            </span>
            <span className="text-stone-300">•</span>
            <span className="text-[11px] text-stone-500 font-medium">
              Hello, {profile.displayName || 'Friend'}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#151817] tracking-tight">
            Your growth, in motion.
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 font-normal">
            Small steps. Clear priorities. A life that moves forward.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <div className="px-3.5 py-1.5 rounded-full bg-white border border-stone-200/90 text-xs font-semibold text-stone-700 flex items-center gap-2 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#193B2B] animate-pulse"></span>
            <span className="text-[11px] uppercase tracking-wider text-stone-800">Stage 1: REFLECT &amp; REBUILD</span>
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
      <div className="p-4 sm:p-5 rounded-2xl bg-[#F4EFEB]/80 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white text-[#1B3629] border border-stone-200/80 shrink-0">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#151817]">
              Fell behind or feeling resistance?
            </p>
            <p className="text-[11px] sm:text-xs text-stone-600 font-normal">
              Activate the non-judgmental Reset recovery flow to shrink or pause without penalty.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenRecovery}
          type="button"
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-[#1B3629] text-xs font-semibold uppercase tracking-wider transition-colors shadow-2xs cursor-pointer"
        >
          Open Recovery Flow
        </button>
      </div>

      {/* Secondary Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Weekly Rhythm & Upcoming Actions */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1B3629]" />
                <h4 className="font-serif text-lg font-bold text-[#151817]">Weekly Rhythm</h4>
              </div>
              <span className="text-[11px] font-semibold text-stone-500 tabular-nums">
                {completedCount} of {totalCount} actions completed
              </span>
            </div>

            <p className="text-xs text-stone-600 mb-4 font-normal">
              Upcoming actions queued for this week:
            </p>

            <div className="space-y-2 mb-4">
              {upcomingActions.slice(0, 3).map((act) => (
                <div
                  key={act.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                    act.completed
                      ? 'border-stone-200 bg-stone-50/70 text-stone-400 line-through'
                      : 'border-stone-200/90 bg-[#FAF8F5] text-stone-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onCompleteAction(act.id)}
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                        act.completed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-stone-300 hover:border-stone-500'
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
            className="pt-3 border-t border-stone-100 text-xs font-semibold text-[#193B2B] hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <span>View All Personal Actions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 90-Day Goals & Next Weekly Review */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#1B3629]" />
                <h4 className="font-serif text-lg font-bold text-[#151817]">90-Day Focus</h4>
              </div>
              <button
                onClick={() => onNavigateTab('plan')}
                type="button"
                className="text-xs font-semibold text-[#2F5D47] hover:underline cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Goal</span>
              </button>
            </div>

            <div className="space-y-3 mb-5">
              {activeGoals.slice(0, 2).map((goal) => (
                <div key={goal.id} className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200/80">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-stone-900 truncate max-w-[200px]">{goal.title}</span>
                    <span className="font-mono text-[11px] text-stone-500">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-stone-200/80 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#1B3629] h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(5, goal.progress))}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1.5">{goal.category}</p>
                </div>
              ))}

              {activeGoals.length === 0 && (
                <p className="text-xs text-stone-400 italic py-2">No active 90-day goals set yet.</p>
              )}
            </div>

            {/* Next Weekly Review Card */}
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#193B2B]" />
                <div>
                  <p className="text-xs font-semibold text-stone-900">Next Weekly Review</p>
                  <p className="text-[10px] text-stone-500">Every Sunday • 3-5 gentle minutes</p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('plan')}
                type="button"
                className="px-3 py-1.5 rounded-lg bg-[#193B2B] text-white text-[11px] font-semibold hover:bg-[#13241C] transition-colors cursor-pointer"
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
              className="text-[#193B2B] font-medium hover:underline cursor-pointer"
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
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#193B2B] bg-[#ECFCCB] px-2 py-0.5 rounded-md">
                Upcoming Gathering
              </span>
              <span className="text-xs text-stone-500 font-medium">Sun, 8 Nov · 18:00 WAT</span>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden mb-3 bg-stone-100">
              <img
                src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80"
                alt="Monthly alignment circle"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>

            <h4 className="font-display text-base sm:text-lg font-bold text-[#151817] leading-snug mb-1">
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
              className="text-xs font-bold text-[#193B2B] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>RSVP &amp; Details</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" />
            </button>
          </div>
        </div>

        {/* Featured Commons Resource Recommendation */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md">
                From The Commons
              </span>
              <span className="text-xs text-stone-500 font-medium">Recommended for REFLECT</span>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden mb-3 bg-stone-100">
              <img
                src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80"
                alt="The Art of Slowing Down"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>

            <h4 className="font-display text-base sm:text-lg font-bold text-[#151817] leading-snug mb-1">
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
              className="text-xs font-bold text-[#193B2B] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explore The Commons</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

