import React, { useState } from 'react';
import {
  PersonalGoalItem,
  PersonalActionItem,
  GoalStatus,
} from '../../types/companion';
import {
  Plus,
  Target,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  Archive,
  Edit2,
  Trash2,
  Check,
  Star,
  Calendar,
} from 'lucide-react';

interface MyResetViewProps {
  goals: PersonalGoalItem[];
  actions: PersonalActionItem[];
  onOpenCreateGoal: () => void;
  onEditGoal: (goal: PersonalGoalItem) => void;
  onUpdateGoalStatus: (goalId: string, status: GoalStatus) => Promise<void>;
  onDeleteGoal: (goalId: string) => Promise<void>;
  onAddAction: (goalId?: string) => void;
  onToggleActionComplete: (actionId: string) => Promise<void>;
  onSetAsNextStep: (actionId: string) => Promise<void>;
  onDeleteAction: (actionId: string) => Promise<void>;
}

export const MyResetView: React.FC<MyResetViewProps> = ({
  goals,
  actions,
  onOpenCreateGoal,
  onEditGoal,
  onUpdateGoalStatus,
  onDeleteGoal,
  onAddAction,
  onToggleActionComplete,
  onSetAsNextStep,
  onDeleteAction,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'completed'>('active');

  const filteredGoals = goals.filter((g) => {
    if (statusFilter === 'all') return true;
    return g.status === statusFilter;
  });

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-[#C96B4B]">
            My Reset • Private Tracker
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
            Your 90-Day Goals & Daily Actions
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
            Personal intentions, milestones, and daily movements. Private to you.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onAddAction()}
            type="button"
            className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Action</span>
          </button>

          <button
            onClick={onOpenCreateGoal}
            type="button"
            className="px-4 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <Target className="w-3.5 h-3.5" />
            <span>New 90-Day Goal</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200/60 pb-2 overflow-x-auto">
        {(['active', 'all', 'paused', 'completed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              statusFilter === tab
                ? 'bg-[#542F3A] text-white'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        {filteredGoals.map((goal) => {
          const goalActions = actions.filter((a) => a.goalId === goal.id);

          return (
            <div
              key={goal.id}
              className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs hover:border-stone-300 transition-all space-y-4"
            >
              {/* Goal Title & Badges */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#542F3A]/10 text-[#542F3A] text-[10px] font-bold uppercase tracking-wider">
                      {goal.category}
                    </span>
                    <span className="text-[10px] uppercase font-semibold text-stone-400">
                      {goal.privacy === 'private' ? 'Private' : 'Shared with Circle'}
                    </span>
                    {goal.status === 'paused' && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                        Paused
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#542F3A] leading-snug">
                    {goal.title}
                  </h3>
                  {goal.outcome90Days && (
                    <p className="text-xs text-stone-600 mt-1">
                      <strong className="text-stone-700">90-Day Target:</strong> {goal.outcome90Days}
                    </p>
                  )}
                </div>

                {/* Actions on goal */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => onEditGoal(goal)}
                    title="Edit Goal"
                    type="button"
                    className="p-2 rounded-lg text-stone-400 hover:text-[#542F3A] hover:bg-stone-100 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {goal.status === 'active' ? (
                    <button
                      onClick={() => onUpdateGoalStatus(goal.id, 'paused')}
                      title="Pause Goal"
                      type="button"
                      className="p-2 rounded-lg text-stone-400 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                    >
                      <PauseCircle className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onUpdateGoalStatus(goal.id, 'active')}
                      title="Resume Goal"
                      type="button"
                      className="p-2 rounded-lg text-stone-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                    >
                      <PlayCircle className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    title="Delete Goal"
                    type="button"
                    className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-xs text-stone-500 mb-1">
                  <span>Momentum</span>
                  <span className="font-mono text-[#542F3A] font-bold">{goal.progress}%</span>
                </div>
                <div className="w-full bg-[#F7F2EA] border border-stone-200/60 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#C96B4B] h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(5, goal.progress))}%` }}
                  />
                </div>
              </div>

              {/* Actions under this Goal */}
              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    Associated Actions ({goalActions.length})
                  </p>
                  <button
                    onClick={() => onAddAction(goal.id)}
                    type="button"
                    className="text-xs font-bold text-[#C96B4B] hover:text-[#B05537] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Action</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {goalActions.map((act) => (
                    <div
                      key={act.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs transition-colors ${
                        act.completed
                          ? 'border-stone-200 bg-stone-50/70 text-stone-400 line-through'
                          : act.isNextStep
                          ? 'border-[#542F3A]/40 bg-[#F7F2EA] text-[#292725] font-medium shadow-2xs'
                          : 'border-stone-200 bg-white text-[#292725]'
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onToggleActionComplete(act.id)}
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                            act.completed
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-stone-300 hover:border-[#C96B4B]'
                          }`}
                        >
                          {act.completed && <Check className="w-2.5 h-2.5" />}
                        </button>
                        <span className="truncate">{act.title}</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {act.dueDate && (
                          <span className="text-[10px] text-stone-500 font-mono flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-stone-400" />
                            {new Date(act.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                          </span>
                        )}

                        {!act.completed && (
                          <button
                            type="button"
                            onClick={() => onSetAsNextStep(act.id)}
                            title={act.isNextStep ? 'Current Next Step' : 'Set as My Next Step'}
                            className={`p-1 rounded-md transition-colors cursor-pointer ${
                              act.isNextStep
                                ? 'text-[#D8B985] bg-[#542F3A]'
                                : 'text-stone-400 hover:text-[#C96B4B] hover:bg-stone-100'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onDeleteAction(act.id)}
                          className="p-1 rounded-md text-stone-300 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {goalActions.length === 0 && (
                    <p className="text-xs text-stone-400 italic py-1">No actions assigned yet.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredGoals.length === 0 && (
          <div className="p-8 rounded-3xl bg-white border border-stone-200 text-center">
            <Target className="w-10 h-10 text-[#542F3A]/30 mx-auto mb-2" />
            <h4 className="font-serif text-lg font-bold text-[#542F3A]">No Goals Found</h4>
            <p className="text-xs text-stone-500 mt-1 mb-4">
              Begin by creating your first 90-day focus priority.
            </p>
            <button
              onClick={onOpenCreateGoal}
              type="button"
              className="px-5 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer transition-colors"
            >
              Build 90-Day Goal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
