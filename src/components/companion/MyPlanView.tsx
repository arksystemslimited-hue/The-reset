import React, { useState } from 'react';
import {
  PersonalGoalItem,
  PersonalActionItem,
  WeeklyReviewData,
  FinancialPlanData,
  HealthPlanData,
  GoalStatus,
} from '../../types/companion';
import { MyResetView } from './MyResetView';
import { WeeklyReviewView } from './WeeklyReviewView';
import { WellbeingView } from './WellbeingView';
import {
  Target,
  CalendarCheck,
  Coins,
  HeartPulse,
} from 'lucide-react';

interface MyPlanViewProps {
  userId: string;
  goals: PersonalGoalItem[];
  actions: PersonalActionItem[];
  reviews: WeeklyReviewData[];
  financialPlan: FinancialPlanData | null;
  healthPlan: HealthPlanData | null;
  onOpenCreateGoal: () => void;
  onEditGoal: (goal: PersonalGoalItem) => void;
  onUpdateGoalStatus: (goalId: string, status: GoalStatus) => Promise<void>;
  onDeleteGoal: (goalId: string) => Promise<void>;
  onAddAction: (goalId?: string) => void;
  onToggleActionComplete: (actionId: string) => Promise<void>;
  onSetAsNextStep: (actionId: string) => Promise<void>;
  onDeleteAction: (actionId: string) => Promise<void>;
  onSaveReview: (review: WeeklyReviewData) => Promise<void>;
  onSaveFinancialPlan: (plan: FinancialPlanData) => Promise<void>;
  onSaveHealthPlan: (plan: HealthPlanData) => Promise<void>;
}

export const MyPlanView: React.FC<MyPlanViewProps> = ({
  userId,
  goals,
  actions,
  reviews,
  financialPlan,
  healthPlan,
  onOpenCreateGoal,
  onEditGoal,
  onUpdateGoalStatus,
  onDeleteGoal,
  onAddAction,
  onToggleActionComplete,
  onSetAsNextStep,
  onDeleteAction,
  onSaveReview,
  onSaveFinancialPlan,
  onSaveHealthPlan,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'goals' | 'reviews' | 'financial' | 'health'>('goals');

  interface SubTabItem {
    id: 'goals' | 'reviews' | 'financial' | 'health';
    label: string;
    icon: React.ElementType;
    count?: number;
  }

  const subTabs: SubTabItem[] = [
    { id: 'goals', label: 'Goals & Daily Steps', icon: Target, count: goals.length },
    { id: 'reviews', label: 'Weekly Reviews', icon: CalendarCheck, count: reviews.length },
    { id: 'financial', label: 'Financial Plan', icon: Coins },
    { id: 'health', label: 'Health & Vitality', icon: HeartPulse },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Plan Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-[#542F3A]">
            My Plan • 90-Day Continuity & Personal Growth
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
            Your Intentions, Reviews & Well-Being
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
            Holistic growth balancing career, financial clarity, and physical vitality.
          </p>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-stone-200/60 border border-stone-200/90 overflow-x-auto">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#542F3A] text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-950 hover:bg-white/60'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#E9BBA7]' : 'text-stone-500'}`} />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-white/20 text-[#E9BBA7]' : 'bg-stone-300/70 text-stone-800'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sub-View Content */}
      <div className="pt-2">
        {activeSubTab === 'goals' && (
          <MyResetView
            goals={goals}
            actions={actions}
            onOpenCreateGoal={onOpenCreateGoal}
            onEditGoal={onEditGoal}
            onUpdateGoalStatus={onUpdateGoalStatus}
            onDeleteGoal={onDeleteGoal}
            onAddAction={onAddAction}
            onToggleActionComplete={onToggleActionComplete}
            onSetAsNextStep={onSetAsNextStep}
            onDeleteAction={onDeleteAction}
          />
        )}

        {activeSubTab === 'reviews' && (
          <WeeklyReviewView
            userId={userId}
            reviews={reviews}
            actions={actions}
            onSaveReview={onSaveReview}
          />
        )}

        {(activeSubTab === 'financial' || activeSubTab === 'health') && (
          <WellbeingView
            userId={userId}
            financialPlan={financialPlan}
            healthPlan={healthPlan}
            onSaveFinancialPlan={onSaveFinancialPlan}
            onSaveHealthPlan={onSaveHealthPlan}
          />
        )}
      </div>
    </div>
  );
};
