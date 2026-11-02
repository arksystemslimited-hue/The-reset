import React, { useState } from 'react';
import {
  GoalCategory,
  GoalPrivacy,
  PersonalGoalItem,
  PersonalActionItem,
  GoalMilestone,
} from '../../types/companion';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Shield,
  Sparkles,
  Target,
  Plus,
  Trash2,
} from 'lucide-react';

interface GoalCreationWizardProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
  onSaveGoal: (goal: PersonalGoalItem, initialAction?: PersonalActionItem) => Promise<void>;
  editingGoal?: PersonalGoalItem | null;
}

export const GoalCreationWizard: React.FC<GoalCreationWizardProps> = ({
  userId,
  isOpen,
  onClose,
  onSaveGoal,
  editingGoal,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);

  const [category, setCategory] = useState<GoalCategory>(
    editingGoal?.category || 'Personal growth'
  );
  const [title, setTitle] = useState(editingGoal?.title || '');
  const [whyItMatters, setWhyItMatters] = useState(editingGoal?.whyItMatters || '');
  const [outcome90Days, setOutcome90Days] = useState(editingGoal?.outcome90Days || '');

  const [milestones, setMilestones] = useState<GoalMilestone[]>(
    editingGoal?.milestones || [
      { id: 'm1', title: 'Day 30: Baseline habits established', dueDate: '', completed: false },
      { id: 'm2', title: 'Day 60: Core system operational', dueDate: '', completed: false },
      { id: 'm3', title: 'Day 90: Measurable outcome reached', dueDate: '', completed: false },
    ]
  );

  const [nextActionTitle, setNextActionTitle] = useState('');
  const [nextActionDate, setNextActionDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });

  const [privacy, setPrivacy] = useState<GoalPrivacy>(editingGoal?.privacy || 'private');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const categories: GoalCategory[] = [
    'Personal growth',
    'Financial well-being',
    'Health and well-being',
    'Work or education',
    'Relationships and family',
    'Community or leadership',
    'Other',
  ];

  const categoryExamples: Record<GoalCategory, string[]> = {
    'Personal growth': [
      'Establish a 20-minute daily morning reflection space',
      'Read 3 foundational non-fiction books with chapter synthesis',
    ],
    'Financial well-being': [
      'Build a 1-month emergency buffer and automate savings',
      'Conduct a complete personal cash flow audit and debt payoff schedule',
    ],
    'Health and well-being': [
      'Protect an 8-hour sleep window 5 nights per week',
      'Consistent 30-minute daily walking or mobility habit',
    ],
    'Work or education': [
      'Complete a professional certification or project portfolio',
      'Establish focused deep-work time blocks without messaging interruptions',
    ],
    'Relationships and family': [
      'Weekly tech-free dinner with loved ones',
      'Schedule intentional connection calls with close friends',
    ],
    'Community or leadership': [
      'Mentor one emerging junior colleague monthly',
      'Contribute to a community initiative with clear volunteer hours',
    ],
    'Other': [
      'Define a focused creative project or personal sabbatical plan',
    ],
  };

  const handleMilestoneChange = (index: number, newTitle: string) => {
    const updated = [...milestones];
    updated[index].title = newTitle;
    setMilestones(updated);
  };

  const handleMilestoneDateChange = (index: number, newDate: string) => {
    const updated = [...milestones];
    updated[index].dueDate = newDate;
    setMilestones(updated);
  };

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      { id: 'm-' + Date.now(), title: 'Checkpoint', dueDate: '', completed: false },
    ]);
  };

  const removeMilestone = (idx: number) => {
    setMilestones(milestones.filter((_, i) => i !== idx));
  };

  const handleFinish = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const goalId = editingGoal?.id || 'goal-' + Date.now();

      const goalData: PersonalGoalItem = {
        id: goalId,
        userId,
        category,
        title: title.trim(),
        whyItMatters: whyItMatters.trim(),
        outcome90Days: outcome90Days.trim() || title.trim(),
        milestones,
        privacy,
        status: editingGoal?.status || 'active',
        progress: editingGoal?.progress || 0,
        createdAt: editingGoal?.createdAt || now,
        updatedAt: now,
      };

      let initialAction: PersonalActionItem | undefined = undefined;
      if (!editingGoal && nextActionTitle.trim()) {
        initialAction = {
          id: 'act-' + Date.now(),
          userId,
          goalId,
          goalTitle: title.trim(),
          title: nextActionTitle.trim(),
          dueDate: nextActionDate,
          completed: false,
          isNextStep: true,
          size: 'standard',
          createdAt: now,
          updatedAt: now,
        };
      }

      await onSaveGoal(goalData, initialAction);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-[#F7F2EA] rounded-3xl border border-stone-200/90 shadow-2xl p-6 sm:p-8 text-[#292725] max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-6">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#542F3A]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              {editingGoal ? 'Revise 90-Day Goal' : 'Guided 90-Day Goal Builder'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-stone-500">Step {step} of 7</span>
            <button
              onClick={onClose}
              type="button"
              className="p-1 rounded-full text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* STEP 1: CATEGORY */}
        {step === 1 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 1: Choose Your Focus Area</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-5 font-normal">
              Select one life domain to center this 90-day intention around.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`p-3.5 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    category === c
                      ? 'border-[#542F3A] bg-[#542F3A] text-white shadow-xs'
                      : 'border-stone-200 bg-white text-stone-800 hover:border-stone-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep(2)}
              type="button"
              className="w-full py-3.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
            >
              <span>Continue to Goal Description</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: WHAT DO YOU WANT TO ACHIEVE */}
        {step === 2 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 2: What do you want to achieve?</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-4 font-normal">
              Write a clear, grounded statement of your goal in plain words.
            </p>

            <div className="mb-4">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Build an intentional morning reflection & priority habit"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
              />
            </div>

            {/* Examples helper */}
            <div className="mb-6 p-3.5 rounded-xl bg-white border border-stone-200 text-xs">
              <p className="font-semibold text-stone-700 mb-2">Inspirations for {category}:</p>
              <div className="space-y-1.5">
                {categoryExamples[category]?.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTitle(ex)}
                    className="block w-full text-left text-[11px] text-[#C96B4B] hover:underline cursor-pointer font-medium"
                  >
                    • {ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                type="button"
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!title.trim()}
                type="button"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer transition-colors shadow-md"
              >
                <span>Next: Why It Matters</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: WHY DOES THIS MATTER */}
        {step === 3 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 3: Why does this matter to you?</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-4 font-normal">
              Optional private reflection. Connecting with your genuine motivation anchors you when obstacles arise.
            </p>

            <div className="mb-6">
              <textarea
                rows={4}
                value={whyItMatters}
                onChange={(e) => setWhyItMatters(e.target.value)}
                placeholder="What will this unlock for your peace of mind, energy, or loved ones?"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
              />
              <p className="text-[11px] text-stone-400 mt-1 italic">
                This reflection is strictly private and never shared.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                type="button"
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                type="button"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
              >
                <span>Next: 90-Day Outcome</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: 90-DAY OUTCOME */}
        {step === 4 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 4: Progress After 90 Days</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-4 font-normal">
              Define a realistic, observable outcome you expect to see at the end of the 90-day continuity period.
            </p>

            <div className="mb-6">
              <textarea
                rows={3}
                value={outcome90Days}
                onChange={(e) => setOutcome90Days(e.target.value)}
                placeholder="e.g. A clear routine where I review priorities every Monday and save KSh 10,000 monthly"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(3)}
                type="button"
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(5)}
                type="button"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
              >
                <span>Next: Milestones</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: MILESTONES */}
        {step === 5 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 5: Break into Milestones</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-4 font-normal">
              Monthly checkpoints keep 90 days tangible. Adjust or customize the milestones below.
            </p>

            <div className="space-y-3 mb-4">
              {milestones.map((m, idx) => (
                <div key={m.id} className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#542F3A]">
                      Checkpoint {idx + 1}
                    </span>
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMilestone(idx)}
                        className="text-stone-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={m.title}
                    onChange={(e) => handleMilestoneChange(idx, e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#C96B4B]"
                  />
                  <input
                    type="date"
                    value={m.dueDate}
                    onChange={(e) => handleMilestoneDateChange(idx, e.target.value)}
                    className="px-3 py-1 rounded-lg border border-stone-300 text-[11px] text-stone-600 bg-[#F7F2EA]"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addMilestone}
              className="w-full mb-6 py-2 border border-dashed border-[#542F3A]/30 rounded-xl text-xs text-[#542F3A] hover:bg-stone-50 flex items-center justify-center gap-1.5 cursor-pointer font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Another Milestone</span>
            </button>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(4)}
                type="button"
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(6)}
                type="button"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
              >
                <span>Next: Choose Next Action</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: IMMEDIATE NEXT ACTION */}
        {step === 6 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 6: Choose Your Next Action</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-4 font-normal">
              Every meaningful goal starts with one manageable action you can take right away.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  First Immediate Action
                </label>
                <input
                  type="text"
                  value={nextActionTitle}
                  onChange={(e) => setNextActionTitle(e.target.value)}
                  placeholder="e.g. Schedule 15 minutes to organize notes or set up calendar"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={nextActionDate}
                  onChange={(e) => setNextActionDate(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(5)}
                type="button"
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(7)}
                type="button"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
              >
                <span>Next: Privacy Setting</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 7: PRIVACY SETTING */}
        {step === 7 && (
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Step 7: Privacy & Sharing</h3>
            <p className="text-xs sm:text-sm text-stone-600 mb-4 font-normal">
              Personal goals are private by default. You control what is shared.
            </p>

            <div className="space-y-3 mb-6">
              <label
                onClick={() => setPrivacy('private')}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  privacy === 'private'
                    ? 'border-[#542F3A] bg-white shadow-xs'
                    : 'border-stone-200 bg-stone-50/60'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center mt-0.5 ${
                    privacy === 'private' ? 'border-[#542F3A] bg-[#542F3A] text-white' : 'border-stone-300'
                  }`}
                >
                  {privacy === 'private' && <Check className="w-2.5 h-2.5" />}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-xs text-stone-900">
                    <Shield className="w-3.5 h-3.5 text-[#542F3A]" />
                    <span>Private (Default)</span>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Visible only to you. Not shared with team members or accountability circles.
                  </p>
                </div>
              </label>

              <label
                onClick={() => setPrivacy('circle')}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  privacy === 'circle'
                    ? 'border-[#542F3A] bg-white shadow-xs'
                    : 'border-stone-200 bg-stone-50/60'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center mt-0.5 ${
                    privacy === 'circle' ? 'border-[#542F3A] bg-[#542F3A] text-white' : 'border-stone-300'
                  }`}
                >
                  {privacy === 'circle' && <Check className="w-2.5 h-2.5" />}
                </div>
                <div>
                  <p className="font-semibold text-xs text-stone-900">Share with Accountability Circle</p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Goal title is shared with your small 5–7 member circle for gentle mutual support. Reflections remain private.
                  </p>
                </div>
              </label>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(6)}
                type="button"
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                disabled={saving}
                type="button"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md disabled:opacity-40 cursor-pointer transition-colors"
              >
                {saving ? <span>Saving Goal...</span> : <span>Save & Activate Goal</span>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
