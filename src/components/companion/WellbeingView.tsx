import React, { useState } from 'react';
import { FinancialPlanData, HealthPlanData } from '../../types/companion';
import {
  Banknote,
  Heart,
  Shield,
  Save,
  CheckCircle2,
  Sparkles,
  Info,
  Lock,
} from 'lucide-react';

interface WellbeingViewProps {
  userId: string;
  financialPlan: FinancialPlanData | null;
  healthPlan: HealthPlanData | null;
  onSaveFinancialPlan: (plan: FinancialPlanData) => Promise<void>;
  onSaveHealthPlan: (plan: HealthPlanData) => Promise<void>;
}

export const WellbeingView: React.FC<WellbeingViewProps> = ({
  userId,
  financialPlan,
  healthPlan,
  onSaveFinancialPlan,
  onSaveHealthPlan,
}) => {
  const [activeTab, setActiveTab] = useState<'financial' | 'health'>('financial');

  // Financial State
  const [monthlyIncomeBaseline, setMonthlyIncomeBaseline] = useState(
    financialPlan?.monthlyIncomeBaseline || ''
  );
  const [essentialExpenses, setEssentialExpenses] = useState(
    financialPlan?.essentialExpenses || ''
  );
  const [savingsGoalAmount, setSavingsGoalAmount] = useState(
    financialPlan?.savingsGoalAmount || ''
  );
  const [emergencyFundStatus, setEmergencyFundStatus] = useState(
    financialPlan?.emergencyFundStatus || ''
  );
  const [debtRepaymentPlan, setDebtRepaymentPlan] = useState(
    financialPlan?.debtRepaymentPlan || ''
  );
  const [ninetyDayPriorities, setNinetyDayPriorities] = useState(
    financialPlan?.ninetyDayPriorities || ''
  );
  const [weeklyHabitCommitment, setWeeklyHabitCommitment] = useState(
    financialPlan?.weeklyHabitCommitment || ''
  );

  // Health State
  const [sleepTargetHours, setSleepTargetHours] = useState(
    healthPlan?.sleepTargetHours || '7 - 8 hours per night'
  );
  const [physicalActivityRoutine, setPhysicalActivityRoutine] = useState(
    healthPlan?.physicalActivityRoutine || ''
  );
  const [nutritionHabits, setNutritionHabits] = useState(
    healthPlan?.nutritionHabits || ''
  );
  const [stressRecoveryProtocol, setStressRecoveryProtocol] = useState(
    healthPlan?.stressRecoveryProtocol || ''
  );
  const [preventiveHealthActions, setPreventiveHealthActions] = useState(
    healthPlan?.preventiveHealthActions || ''
  );
  const [supportPartner, setSupportPartner] = useState(
    healthPlan?.supportPartner || ''
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSaveFinancial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const plan: FinancialPlanData = {
        monthlyIncomeBaseline,
        essentialExpenses,
        savingsGoalAmount,
        emergencyFundStatus,
        debtRepaymentPlan,
        ninetyDayPriorities,
        weeklyHabitCommitment,
        updatedAt: new Date().toISOString(),
      };
      await onSaveFinancialPlan(plan);
      setSavedNotice('Financial well-being template saved securely. 100% private.');
      setTimeout(() => setSavedNotice(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveHealth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const plan: HealthPlanData = {
        sleepTargetHours,
        physicalActivityRoutine,
        nutritionHabits,
        stressRecoveryProtocol,
        preventiveHealthActions,
        supportPartner,
        updatedAt: new Date().toISOString(),
      };
      await onSaveHealthPlan(plan);
      setSavedNotice('Health and well-being intentions saved securely. 100% private.');
      setTimeout(() => setSavedNotice(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="border-b border-stone-200 pb-4">
        <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1B3629]">
          Foundation Pillars • Mandatory Components
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#151817]">
          Financial & Health Well-Being
        </h2>
        <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
          Intentional reflection templates designed to build practical clarity, restorative rhythms, and sustainable personal foundations.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('financial')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl border text-xs sm:text-sm font-semibold tracking-wide transition-all cursor-pointer ${
            activeTab === 'financial'
              ? 'border-[#1B3629] bg-[#1B3629] text-white shadow-sm'
              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
          }`}
        >
          <Banknote className="w-4 h-4" />
          <span>Financial Well-Being</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('health')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl border text-xs sm:text-sm font-semibold tracking-wide transition-all cursor-pointer ${
            activeTab === 'health'
              ? 'border-[#1B3629] bg-[#1B3629] text-white shadow-sm'
              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Health & Well-Being</span>
        </button>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-[#1B3629] text-white text-xs sm:text-sm flex items-center gap-2 shadow-md">
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* TAB 1: FINANCIAL WELL-BEING */}
      {activeTab === 'financial' && (
        <form onSubmit={handleSaveFinancial} className="space-y-6">
          {/* Privacy & Educational Disclaimer */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#2F5D47] shrink-0 mt-0.5" />
            <div className="text-xs text-stone-600 leading-relaxed font-normal">
              <strong className="text-stone-900 block font-semibold mb-0.5">Strict Educational & Privacy Protocol</strong>
              This tool is an educational planning template, not personalized investment or credit advice. No bank credentials, account numbers, or balances are ever required or stored. Your financial reflections are strictly private to you and never visible to team members or cohort sponsors.
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-5">
            {/* 1. Cash flow baseline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  1. Baseline Cash Flow Reflection
                </label>
                <input
                  type="text"
                  value={monthlyIncomeBaseline}
                  onChange={(e) => setMonthlyIncomeBaseline(e.target.value)}
                  placeholder="e.g. Predictable monthly income baseline"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Essential Needs vs Discretionary
                </label>
                <input
                  type="text"
                  value={essentialExpenses}
                  onChange={(e) => setEssentialExpenses(e.target.value)}
                  placeholder="e.g. Housing, utilities, groceries vs leisure"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
                />
              </div>
            </div>

            {/* 2. Savings & Emergency Fund */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  2. Emergency Cushion Habit
                </label>
                <input
                  type="text"
                  value={emergencyFundStatus}
                  onChange={(e) => setEmergencyFundStatus(e.target.value)}
                  placeholder="e.g. 1 month essential expenses buffer target"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Automated Savings Habit
                </label>
                <input
                  type="text"
                  value={savingsGoalAmount}
                  onChange={(e) => setSavingsGoalAmount(e.target.value)}
                  placeholder="e.g. Save 10% of income on 1st of month"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
                />
              </div>
            </div>

            {/* 3. Debt Awareness */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                3. Debt Awareness & Structured Repayment Schedule
              </label>
              <textarea
                rows={2}
                value={debtRepaymentPlan}
                onChange={(e) => setDebtRepaymentPlan(e.target.value)}
                placeholder="High-level sequence for tackling obligations (e.g. avalanche or snowball method)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            {/* 4. 90-Day Financial Priorities */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                4. Top 90-Day Financial Priorities
              </label>
              <textarea
                rows={2}
                value={ninetyDayPriorities}
                onChange={(e) => setNinetyDayPriorities(e.target.value)}
                placeholder="What single financial movement will bring the greatest clarity or peace this quarter?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            {/* 5. Weekly Habit */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                5. Weekly Micro-Habit (Can voluntarily share with circle)
              </label>
              <input
                type="text"
                value={weeklyHabitCommitment}
                onChange={(e) => setWeeklyHabitCommitment(e.target.value)}
                placeholder="e.g. Review transactions every Friday afternoon for 10 minutes"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="py-3 px-6 rounded-xl bg-[#1B3629] hover:bg-[#13241C] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Financial Plan'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: HEALTH & WELL-BEING */}
      {activeTab === 'health' && (
        <form onSubmit={handleSaveHealth} className="space-y-6">
          {/* Non-clinical Disclaimer */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#2F5D47] shrink-0 mt-0.5" />
            <div className="text-xs text-stone-600 leading-relaxed font-normal">
              <strong className="text-stone-900 block font-semibold mb-0.5">Non-Clinical Educational Framework</strong>
              This template does not diagnose conditions, prescribe treatments, or provide medical advice. No medical records or clinical diagnoses are required. All entries remain strictly confidential.
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-5">
            {/* Sleep & Rest */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                1. Sleep & Rest Rhythms
              </label>
              <input
                type="text"
                value={sleepTargetHours}
                onChange={(e) => setSleepTargetHours(e.target.value)}
                placeholder="e.g. 7-8 hours, digital curfew at 10:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            {/* Physical Activity */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                2. Physical Movement Intentions
              </label>
              <textarea
                rows={2}
                value={physicalActivityRoutine}
                onChange={(e) => setPhysicalActivityRoutine(e.target.value)}
                placeholder="e.g. 30-minute brisk walk 4 mornings per week, mobility stretches after desk work"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            {/* Nutrition & Hydration */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                3. Sustaining Nutrition & Hydration Habits
              </label>
              <textarea
                rows={2}
                value={nutritionHabits}
                onChange={(e) => setNutritionHabits(e.target.value)}
                placeholder="e.g. Drink 2L water daily, prioritized whole foods for weekday lunches"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            {/* Stress Management */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                4. Stress Recovery & Emotional Regulation
              </label>
              <textarea
                rows={2}
                value={stressRecoveryProtocol}
                onChange={(e) => setStressRecoveryProtocol(e.target.value)}
                placeholder="What is your immediate reset when overwhelm hits? (e.g. 5-minute box breathing, walk outside)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
              />
            </div>

            {/* Preventive care */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  5. Preventive Self-Care Intentions
                </label>
                <input
                  type="text"
                  value={preventiveHealthActions}
                  onChange={(e) => setPreventiveHealthActions(e.target.value)}
                  placeholder="e.g. Schedule annual wellness checkup"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Support Anchor / Walking Buddy
                </label>
                <input
                  type="text"
                  value={supportPartner}
                  onChange={(e) => setSupportPartner(e.target.value)}
                  placeholder="e.g. Colleague, spouse, or accountability friend"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="py-3 px-6 rounded-xl bg-[#1B3629] hover:bg-[#13241C] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Health Plan'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
