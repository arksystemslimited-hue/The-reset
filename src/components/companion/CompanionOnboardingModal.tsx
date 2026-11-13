import React, { useState } from 'react';
import { UserProfileData, GoalCategory } from '../../types/companion';
import { saveUserProfile, savePersonalGoal, savePersonalAction } from '../../services/companionService';
import {
  Sparkles,
  ArrowRight,
  Check,
  Compass,
  Users,
  UserCheck,
  Target,
  Heart,
  TrendingUp,
  Brain,
  Briefcase,
  Moon,
  ChevronRight,
  X,
} from 'lucide-react';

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

  // Step 1: Focus Area
  const focusAreas = [
    { id: 'Personal growth', label: 'Personal Growth & Clarity', icon: Brain, desc: 'Reflection, habits, and mindset' },
    { id: 'Financial well-being', label: 'Financial Well-being', icon: TrendingUp, desc: 'Budgeting, buffers, and clarity' },
    { id: 'Health and well-being', label: 'Health & Vitality', icon: Heart, desc: 'Movement, nutrition, and energy' },
    { id: 'Work or education', label: 'Work & Purpose', icon: Briefcase, desc: 'Career projects, focus, and craft' },
    { id: 'Relationships and family', label: 'Relationships & Connection', icon: Users, desc: 'Family, friends, and presence' },
    { id: 'Rest & Restoration', label: 'Rest & Restoration', icon: Moon, desc: 'Sleep rhythms and stress reduction' },
  ];
  const [selectedFocus, setSelectedFocus] = useState<string>('Personal growth');

  // Step 2: What meaningful progress looks like
  const visionTemplates = [
    'Daily consistency and 20 minutes of undisturbed morning clarity.',
    'Clear financial peace of mind with a 3-month reserve buffer.',
    'Restful 7-8 hours of sleep and high daily physical vitality.',
    'Calm, focused execution on my key project without chronic burnout.',
  ];
  const [progressVision, setProgressVision] = useState(visionTemplates[0]);

  // Step 3: Preferred working mode
  const workingModes = [
    {
      id: 'independent',
      title: 'Independent & Self-Paced',
      desc: 'Quiet personal reflection, private tracking, and self-directed rhythm.',
      icon: Compass,
    },
    {
      id: 'partner',
      title: 'With an Accountability Partner',
      desc: 'Paired weekly check-in with a peer for encouragement and steady continuity.',
      icon: UserCheck,
    },
    {
      id: 'community',
      title: 'With a Community Circle',
      desc: 'Engaged in shared cohort gatherings, open discussions, and circle sessions.',
      icon: Users,
    },
  ];
  const [selectedMode, setSelectedMode] = useState<'independent' | 'partner' | 'community'>('independent');

  const [saving, setSaving] = useState(false);

  const completeWithData = async (isSkipped = false) => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const chosenFocus = isSkipped ? 'Personal growth' : selectedFocus;
      const chosenVision = isSkipped
        ? 'Consistent daily clarity and intentional progress on priorities.'
        : progressVision;
      const chosenMode = isSkipped ? 'independent' : selectedMode;

      const profile: UserProfileData = {
        userId,
        email,
        displayName: displayName || email.split('@')[0],
        track: chosenMode === 'community' ? 'team' : 'individual',
        cohort: 'Q4 Edition — November 2026',
        membershipStatus: 'community_participant',
        communityAccessActive: true,
        interestArea: chosenFocus,
        enrolmentStatus: 'FREE_MEMBER',
        entitlements: {
          thirtyDayResetRemaining: 0,
          myResetTier: 'introductory',
          specialistDiscountEligible: false,
        },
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

      // Create an initial anchor goal
      const goalId = 'goal-' + Date.now();
      const mappedCategory = (
        chosenFocus === 'Rest & Restoration' ? 'Health and well-being' : chosenFocus
      ) as GoalCategory;

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dueDate = tomorrow.toISOString().split('T')[0];

      await savePersonalGoal(userId, {
        id: goalId,
        userId,
        category: mappedCategory,
        title: `Cultivate ${chosenFocus.toLowerCase()}`,
        whyItMatters: 'To make intentional room for consistent growth.',
        outcome90Days: chosenVision,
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

      // Create flagship first next step
      const actionId = 'act-' + Date.now();
      await savePersonalAction(userId, {
        id: actionId,
        userId,
        goalId,
        goalTitle: `Cultivate ${chosenFocus.toLowerCase()}`,
        title: `Review priorities and dedicate 15 minutes to ${chosenFocus.toLowerCase()}`,
        dueDate,
        completed: false,
        isNextStep: true,
        size: 'micro',
        createdAt: now,
        updatedAt: now,
      });

      onComplete(profile);
    } catch (err) {
      console.error('Onboarding save error:', err);
      // Fallback in case of network issue
      onComplete({
        userId,
        email,
        displayName: displayName || email.split('@')[0],
        track: 'individual',
        cohort: 'Q4 Edition — November 2026',
        membershipStatus: 'community_participant',
        communityAccessActive: true,
        enrolmentStatus: 'FREE_MEMBER',
        entitlements: {
          thirtyDayResetRemaining: 0,
          myResetTier: 'introductory',
          specialistDiscountEligible: false,
        },
        onboardingComplete: true,
        reminderDays: ['Mon', 'Wed', 'Fri'],
        reminderTime: '08:30',
        reminderFrequency: 'weekdays',
        emailReminders: true,
        whatsappReminders: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#F7F2EA] rounded-3xl border border-stone-200/90 shadow-2xl p-6 sm:p-8 text-[#292725]">
        {/* Header & Step Indicator */}
        <div className="flex items-center justify-between mb-5 border-b border-stone-200 pb-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png"
              alt="The Reset official logo"
              className="w-7 h-7 object-contain rounded-full shadow-2xs"
            />
            <span className="text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              Welcome to The Reset
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-stone-500">
              Step {step} of 3
            </span>
            <button
              type="button"
              onClick={() => completeWithData(true)}
              disabled={saving}
              className="text-xs font-medium text-stone-400 hover:text-stone-700 underline cursor-pointer"
            >
              Skip setup
            </button>
          </div>
        </div>

        {/* STEP 1: Focus Area */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
                Where would you like to begin?
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 font-normal">
                Choose the primary focus area for your upcoming reset. You can add more anytime.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {focusAreas.map((item) => {
                const Icon = item.icon;
                const isSelected = selectedFocus === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFocus(item.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#C96B4B] bg-white ring-2 ring-[#C96B4B]/20 shadow-2xs'
                        : 'border-stone-200 bg-white/60 hover:bg-white hover:border-stone-300'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isSelected ? 'bg-[#542F3A] text-white' : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-xs sm:text-sm text-stone-900">{item.label}</p>
                      <p className="text-[11px] text-stone-500 leading-snug mt-0.5">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-stone-200/80">
              <span className="text-xs text-stone-400">Step 1 of 3</span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-sm active:scale-[0.98]"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Meaningful Progress */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
                What does meaningful progress look like?
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 font-normal">
                Define the tangible feeling or outcome you want to experience in the next 90 days.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              {visionTemplates.map((template) => {
                const isSelected = progressVision === template;
                return (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setProgressVision(template)}
                    className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'border-[#C96B4B] bg-white text-stone-900 shadow-2xs font-semibold ring-1 ring-[#C96B4B]'
                        : 'border-stone-200 bg-white/50 text-stone-700 hover:bg-white'
                    }`}
                  >
                    <span>{template}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#C96B4B] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Or personalize in your own words
              </label>
              <textarea
                rows={2}
                value={progressVision}
                onChange={(e) => setProgressVision(e.target.value)}
                placeholder="Describe your 90-day progress picture..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]"
              />
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-stone-200/80">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-700 text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-stone-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-sm active:scale-[0.98]"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Working Mode */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
                How do you prefer to move forward?
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 font-normal">
                Choose your working style. You can adjust this whenever you like.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              {workingModes.map((mode) => {
                const Icon = mode.icon;
                const isSelected = selectedMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setSelectedMode(mode.id as any)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#C96B4B] bg-white ring-2 ring-[#C96B4B]/20 shadow-2xs'
                        : 'border-stone-200 bg-white/60 hover:bg-white hover:border-stone-300'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isSelected ? 'bg-[#542F3A] text-white' : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-xs sm:text-sm text-stone-900">{mode.title}</p>
                      <p className="text-[11px] text-stone-500 leading-snug mt-0.5">{mode.desc}</p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#C96B4B] shrink-0 mt-1" />}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-stone-200/80">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-700 text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-stone-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => completeWithData(false)}
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
              >
                <span>{saving ? 'Saving...' : 'Enter My Reset'}</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
