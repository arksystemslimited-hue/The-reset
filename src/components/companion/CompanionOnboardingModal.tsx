import React, { useState } from 'react';
import { UserProfileData, ProgrammeTrack, GoalCategory } from '../../types/companion';
import { saveUserProfile, savePersonalGoal, savePersonalAction, saveTeam } from '../../services/companionService';
import { Compass, Users, Check, ArrowRight, Sparkles } from 'lucide-react';

interface CompanionOnboardingModalProps {
  userId: string;
  email: string;
  displayName: string;
  onComplete: (profile: UserProfileData) => void;
}

export const CompanionOnboardingModal: React.FC<CompanionOnboardingModalProps> = ({
  userId,
  email,
  displayName,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [track, setTrack] = useState<ProgrammeTrack>('individual');
  const [cohortCode, setCohortCode] = useState('RESET-Q4-ALPHA');
  const [teamName, setTeamName] = useState('Founding Cohort Alpha');

  // Step 2
  const [category, setCategory] = useState<GoalCategory>('Personal growth');
  const [goalTitle, setGoalTitle] = useState('Establish an intentional morning reflection & priority habit');
  const [outcome90Days, setOutcome90Days] = useState('Consistent 20-minute daily clarity routine without morning phone distractions');

  // Step 3
  const [actionTitle, setActionTitle] = useState('Audit morning schedule and prepare journal space tonight');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });

  const [saving, setSaving] = useState(false);

  const categories: GoalCategory[] = [
    'Personal growth',
    'Financial well-being',
    'Health and well-being',
    'Work or education',
    'Relationships and family',
    'Community or leadership',
    'Other',
  ];

  const handleFinish = async () => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const teamId = track === 'team' ? cohortCode.toLowerCase().replace(/[^a-z0-9]/g, '-') : undefined;

      const profile: UserProfileData = {
        userId,
        email,
        displayName: displayName || email.split('@')[0],
        track,
        cohort: 'Q4 Edition — November 2026',
        teamId,
        onboardingComplete: true,
        reminderDays: ['Mon', 'Wed', 'Fri'],
        reminderTime: '08:30',
        reminderFrequency: 'weekdays',
        emailReminders: true,
        whatsappReminders: false,
        createdAt: now,
        updatedAt: now,
      };

      await saveUserProfile(profile);

      // If team track, create or register team
      if (track === 'team' && teamId) {
        await saveTeam({
          id: teamId,
          name: teamName || 'Team Cohort',
          cohortCode,
          cohortName: 'Q4 Edition — November 2026',
          ownerId: userId,
          memberNames: [profile.displayName],
          createdAt: now,
          updatedAt: now,
        });
      }

      // Create first goal
      const goalId = 'goal-' + Date.now();
      await savePersonalGoal(userId, {
        id: goalId,
        userId,
        category,
        title: goalTitle,
        whyItMatters: 'To cultivate clarity and intentional action.',
        outcome90Days,
        milestones: [
          { id: 'm1', title: '30-Day Checkpoint: Routine locked in', dueDate, completed: false },
          { id: 'm2', title: '60-Day Checkpoint: Mid-point assessment', dueDate, completed: false },
          { id: 'm3', title: '90-Day Outcome: Full integration', dueDate, completed: false },
        ],
        privacy: 'private',
        status: 'active',
        progress: 0,
        createdAt: now,
        updatedAt: now,
      });

      // Create first action as "My Next Step"
      const actionId = 'act-' + Date.now();
      await savePersonalAction(userId, {
        id: actionId,
        userId,
        goalId,
        goalTitle,
        title: actionTitle,
        dueDate,
        completed: false,
        isNextStep: true,
        size: 'standard',
        createdAt: now,
        updatedAt: now,
      });

      onComplete(profile);
    } catch (err) {
      console.error('Onboarding save error:', err);
      alert('Could not save onboarding profile. Please check your connection and retry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-[#FAF8F5] rounded-3xl border border-stone-200/90 shadow-2xl p-6 sm:p-9 text-[#151817]">
        {/* Progress Dots */}
        <div className="flex items-center justify-between mb-6 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-[#1B3629] text-white">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B3629]">
              The Reset Onboarding
            </span>
          </div>
          <span className="text-xs font-medium text-stone-500">Step {step} of 3</span>
        </div>

        {/* STEP 1: TRACK SELECTION */}
        {step === 1 && (
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              Welcome, {displayName || 'Friend'}
            </h3>
            <p className="text-sm text-stone-600 mb-6 font-normal">
              How are you experiencing The Reset? Choose your primary enrollment track.
            </p>

            <div className="space-y-3 mb-6">
              <label
                onClick={() => setTrack('individual')}
                className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                  track === 'individual'
                    ? 'border-[#1B3629] bg-white shadow-xs'
                    : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 ${
                    track === 'individual' ? 'border-[#1B3629] bg-[#1B3629] text-white' : 'border-stone-300'
                  }`}
                >
                  {track === 'individual' && <Check className="w-3 h-3" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#1B3629]" />
                    <p className="font-semibold text-sm">Individual Track</p>
                  </div>
                  <p className="text-xs text-stone-600 mt-1">
                    Focused on private reflection, individual 90-day intentions, and personal well-being.
                  </p>
                </div>
              </label>

              <label
                onClick={() => setTrack('team')}
                className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                  track === 'team'
                    ? 'border-[#1B3629] bg-white shadow-xs'
                    : 'border-stone-200 bg-stone-50/60 hover:bg-stone-50'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center mt-0.5 ${
                    track === 'team' ? 'border-[#1B3629] bg-[#1B3629] text-white' : 'border-stone-300'
                  }`}
                >
                  {track === 'team' && <Check className="w-3 h-3" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#1B3629]" />
                    <p className="font-semibold text-sm">Team Cohort Track</p>
                  </div>
                  <p className="text-xs text-stone-600 mt-1">
                    Participate with your organization or circle in shared 90-day priorities and charter alignment.
                  </p>
                </div>
              </label>
            </div>

            {track === 'team' && (
              <div className="p-4 rounded-2xl bg-white border border-stone-200/90 mb-6 space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Team or Cohort Code
                  </label>
                  <input
                    type="text"
                    value={cohortCode}
                    onChange={(e) => setCohortCode(e.target.value)}
                    placeholder="e.g. RESET-Q4-ALPHA"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-[#FAF8F5] text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Leadership Team Alpha"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-[#FAF8F5] text-sm"
                  />
                </div>
              </div>
            )}

            <button
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-xl bg-[#1B3629] hover:bg-[#13241C] text-white font-semibold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2"
            >
              <span>Next: Set First 90-Day Goal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: FIRST 90-DAY GOAL */}
        {step === 2 && (
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              Define Your Anchor Goal
            </h3>
            <p className="text-sm text-stone-600 mb-5 font-normal">
              Begin with one primary priority for the upcoming 90 days. Keep it clear, grounded, and realistic.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Priority Area
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium text-left border transition-all ${
                        category === c
                          ? 'border-[#1B3629] bg-[#1B3629] text-white font-semibold'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  What do you want to achieve?
                </label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g. Establish a consistent savings habit or daily rest rhythm"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3629]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  What would success look like after 90 days?
                </label>
                <textarea
                  rows={2}
                  value={outcome90Days}
                  onChange={(e) => setOutcome90Days(e.target.value)}
                  placeholder="Describe the tangible outcome in 1-2 sentences"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3629]"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-2/3 py-3 rounded-xl bg-[#1B3629] hover:bg-[#13241C] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span>Next: Choose Your Next Step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: FIRST NEXT STEP */}
        {step === 3 && (
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              Choose Your Next Step
            </h3>
            <p className="text-sm text-stone-600 mb-5 font-normal">
              The flagship principle of The Reset: one clear, manageable action you can take to make tangible progress.
            </p>

            <div className="space-y-4 mb-6">
              <div className="p-4 rounded-2xl bg-white border border-stone-200">
                <span className="text-[10px] uppercase font-semibold tracking-wider text-[#2F5D47]">
                  Supports Anchor Goal
                </span>
                <p className="text-sm font-bold text-[#151817] mt-0.5">{goalTitle}</p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Immediate Next Action
                </label>
                <input
                  type="text"
                  required
                  value={actionTitle}
                  onChange={(e) => setActionTitle(e.target.value)}
                  placeholder="e.g. Schedule 15 minutes to review monthly expenses"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3629]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={saving}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                disabled={saving}
                className="w-2/3 py-3 rounded-xl bg-[#1B3629] hover:bg-[#13241C] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
              >
                {saving ? <span>Launching Companion...</span> : <span>Enter Companion</span>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
