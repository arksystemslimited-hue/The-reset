import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth, signOut } from '../../services/firebase';
import {
  UserProfileData,
  PersonalGoalItem,
  PersonalActionItem,
  WeeklyReviewData,
  FinancialPlanData,
  HealthPlanData,
  TeamData,
  TeamPriorityItem,
  TeamCharterData,
  AccountabilityCirclePost,
  GoalStatus,
  PriorityStatus,
} from '../../types/companion';
import {
  getUserProfile,
  saveUserProfile,
  getPersonalGoals,
  savePersonalGoal,
  deletePersonalGoal,
  getPersonalActions,
  savePersonalAction,
  deletePersonalAction,
  getWeeklyReviews,
  saveWeeklyReview,
  getWellbeingPlan,
  saveWellbeingPlan,
  getTeam,
  saveTeam,
  getTeamPriorities,
  saveTeamPriority,
  getTeamCharter,
  saveTeamCharter,
  getCirclePosts,
  saveCirclePost,
  wipeUserData,
  syncUserActivityStats,
} from '../../services/companionService';
import { CompanionNav } from './CompanionNav';
import { CompanionAuthModal } from './CompanionAuthModal';
import { CompanionOnboardingModal } from './CompanionOnboardingModal';
import { HomeDashboard } from './HomeDashboard';
import { MyPlanView } from './MyPlanView';
import { CommunityView } from './CommunityView';
import { MyResetView } from './MyResetView';
import { OurResetView } from './OurResetView';
import { WeeklyReviewView } from './WeeklyReviewView';
import { WellbeingView } from './WellbeingView';
import { AccountPrivacyView } from './AccountPrivacyView';
import { GoalCreationWizard } from './GoalCreationWizard';
import { RecoveryFlowModal } from './RecoveryFlowModal';
import {
  Loader2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Compass,
  X,
  Plus,
} from 'lucide-react';

interface CompanionAppProps {
  onBackToPublic: () => void;
}

export const CompanionApp: React.FC<CompanionAppProps> = ({ onBackToPublic }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Companion Data
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [goals, setGoals] = useState<PersonalGoalItem[]>([]);
  const [actions, setActions] = useState<PersonalActionItem[]>([]);
  const [reviews, setReviews] = useState<WeeklyReviewData[]>([]);
  const [financialPlan, setFinancialPlan] = useState<FinancialPlanData | null>(null);
  const [healthPlan, setHealthPlan] = useState<HealthPlanData | null>(null);
  const [team, setTeam] = useState<TeamData | null>(null);
  const [priorities, setPriorities] = useState<TeamPriorityItem[]>([]);
  const [charter, setCharter] = useState<TeamCharterData | null>(null);
  const [circlePosts, setCirclePosts] = useState<AccountabilityCirclePost[]>([]);

  // Navigation
  const [activeTab, setActiveTab] = useState<string>('home');

  // Modals
  const [goalWizardOpen, setGoalWizardOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<PersonalGoalItem | null>(null);
  const [recoveryModalOpen, setRecoveryModalOpen] = useState(false);
  const [addActionModalOpen, setAddActionModalOpen] = useState(false);
  const [newActionTitle, setNewActionTitle] = useState('');
  const [newActionDueDate, setNewActionDueDate] = useState('');
  const [newActionGoalId, setNewActionGoalId] = useState<string>('');

  // Listen to Auth State
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      if (user) {
        await loadUserData(user.uid, user.email || '');
      } else {
        setProfile(null);
      }
    });
    return () => unsub();
  }, []);

  const loadUserData = async (uid: string, email: string) => {
    try {
      const p = await getUserProfile(uid);
      let mergedProfile = p;

      const lookupEmail = (email || p?.email || '').trim().toLowerCase();
      if (p && lookupEmail) {
        try {
          const statusRes = await fetch(`/api/membership/status?email=${encodeURIComponent(lookupEmail)}`);
          if (statusRes.ok) {
            const statusData = await statusRes.json().catch(() => null);
            if (statusData?.found) {
              mergedProfile = {
                ...p,
                membershipStatus: statusData.status,
                communityAccessActive: statusData.communityAccessActive ?? true,
                membershipStartDate: statusData.membershipStartDate ?? p.membershipStartDate ?? null,
                membershipExpiryDate: statusData.membershipExpiryDate ?? p.membershipExpiryDate ?? null,
                pendingPaymentRef: statusData.pendingPaymentRef ?? p.pendingPaymentRef ?? null,
                entitlements: statusData.entitlements ?? p.entitlements,
                enrolmentStatus:
                  statusData.status === 'annual_member'
                    ? 'ENROLLED_INDIVIDUAL'
                    : p.enrolmentStatus === 'FACILITATOR'
                    ? 'FACILITATOR'
                    : 'FREE_MEMBER',
              };
            }
          }
        } catch {
          // Non-blocking fallback to profile state
        }
      }

      setProfile(mergedProfile);

      const [gList, aList, rList, fPlan, hPlan] = await Promise.all([
        getPersonalGoals(uid),
        getPersonalActions(uid),
        getWeeklyReviews(uid),
        getWellbeingPlan<FinancialPlanData>(uid, 'financial'),
        getWellbeingPlan<HealthPlanData>(uid, 'health'),
      ]);

      setGoals(gList);
      setActions(aList);
      setReviews(rList);
      setFinancialPlan(fPlan);
      setHealthPlan(hPlan);

      // Load team data if enrolled in team track
      const teamId = p?.teamId || 'team-alpha';
      const [tData, pList, cData, cpList] = await Promise.all([
        getTeam(teamId),
        getTeamPriorities(teamId),
        getTeamCharter(teamId),
        getCirclePosts(teamId),
      ]);

      setTeam(tData);
      setPriorities(pList);
      setCharter(cData);
      setCirclePosts(cpList);

      // Sync lightweight non-sensitive activity counters for Admin Console visibility
      if (mergedProfile?.onboardingComplete) {
        syncUserActivityStats(uid, {
          goalsCount: gList.length,
          activeGoalsCount: gList.filter((g) => g.status === 'active').length,
          completedActionsCount: aList.filter((a) => a.completed).length,
          totalActionsCount: aList.length,
          reviewsCount: rList.length,
          hasFinancialPlan: Boolean(fPlan),
          hasHealthPlan: Boolean(hPlan),
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    } catch (err) {
      console.error('Error loading companion data:', err);
    }
  };

  // Sync updated counts whenever user mutates goals/actions/reviews/wellbeing
  useEffect(() => {
    if (!currentUser || !profile?.onboardingComplete) return;
    const timer = setTimeout(() => {
      syncUserActivityStats(currentUser.uid, {
        goalsCount: goals.length,
        activeGoalsCount: goals.filter((g) => g.status === 'active').length,
        completedActionsCount: actions.filter((a) => a.completed).length,
        totalActionsCount: actions.length,
        reviewsCount: reviews.length,
        hasFinancialPlan: Boolean(financialPlan),
        hasHealthPlan: Boolean(healthPlan),
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [currentUser?.uid, profile?.onboardingComplete, goals, actions, reviews, financialPlan, healthPlan]);

  // Handlers for Actions
  const activeNextAction = actions.find((a) => a.isNextStep && !a.completed) ||
    actions.find((a) => !a.completed) || null;

  const handleCompleteAction = async (actionId: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const updated = actions.map((a) => {
      if (a.id === actionId) {
        return { ...a, completed: true, completedAt: now };
      }
      return a;
    });
    setActions(updated);

    const completedAct = actions.find((a) => a.id === actionId);
    if (completedAct) {
      await savePersonalAction(currentUser.uid, {
        ...completedAct,
        completed: true,
        completedAt: now,
      });

      // Update goal momentum
      if (completedAct.goalId) {
        const goal = goals.find((g) => g.id === completedAct.goalId);
        if (goal) {
          const newProgress = Math.min(100, (goal.progress || 0) + 20);
          const updatedGoal = { ...goal, progress: newProgress, updatedAt: now };
          setGoals(goals.map((g) => (g.id === goal.id ? updatedGoal : g)));
          await savePersonalGoal(currentUser.uid, updatedGoal);
        }
      }
    }
  };

  const handleRescheduleAction = async (actionId: string, newDate: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const updated = actions.map((a) => (a.id === actionId ? { ...a, dueDate: newDate, updatedAt: now } : a));
    setActions(updated);
    const target = actions.find((a) => a.id === actionId);
    if (target) {
      await savePersonalAction(currentUser.uid, { ...target, dueDate: newDate, updatedAt: now });
    }
  };

  const handleMakeSmaller = async (actionId: string, newTitle: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const updated = actions.map((a) => (a.id === actionId ? { ...a, title: newTitle, size: 'micro' as const, updatedAt: now } : a));
    setActions(updated);
    const target = actions.find((a) => a.id === actionId);
    if (target) {
      await savePersonalAction(currentUser.uid, { ...target, title: newTitle, size: 'micro', updatedAt: now });
    }
  };

  const handleRecordHelp = async (actionId: string, note: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const updated = actions.map((a) => (a.id === actionId ? { ...a, supportNote: note, updatedAt: now } : a));
    setActions(updated);
    const target = actions.find((a) => a.id === actionId);
    if (target) {
      await savePersonalAction(currentUser.uid, { ...target, supportNote: note, updatedAt: now });
    }
  };

  const handleSetAsNextStep = async (actionId: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const updated = actions.map((a) => ({
      ...a,
      isNextStep: a.id === actionId,
      updatedAt: a.id === actionId ? now : a.updatedAt,
    }));
    setActions(updated);
    for (const a of updated) {
      await savePersonalAction(currentUser.uid, a);
    }
  };

  const handleDeleteAction = async (actionId: string) => {
    if (!currentUser) return;
    setActions(actions.filter((a) => a.id !== actionId));
    await deletePersonalAction(currentUser.uid, actionId);
  };

  const handleCreateNewActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newActionTitle.trim()) return;
    const now = new Date().toISOString();
    const goal = goals.find((g) => g.id === newActionGoalId);

    const newAct: PersonalActionItem = {
      id: 'act-' + Date.now(),
      userId: currentUser.uid,
      goalId: newActionGoalId || undefined,
      goalTitle: goal?.title || undefined,
      title: newActionTitle.trim(),
      dueDate: newActionDueDate || new Date().toISOString().split('T')[0],
      completed: false,
      isNextStep: actions.length === 0,
      size: 'standard',
      createdAt: now,
      updatedAt: now,
    };

    setActions([newAct, ...actions]);
    await savePersonalAction(currentUser.uid, newAct);
    setAddActionModalOpen(false);
    setNewActionTitle('');
    setNewActionDueDate('');
  };

  // Handlers for Goals
  const handleSaveGoal = async (goal: PersonalGoalItem, initialAction?: PersonalActionItem) => {
    if (!currentUser) return;
    const idx = goals.findIndex((g) => g.id === goal.id);
    if (idx >= 0) {
      const updated = [...goals];
      updated[idx] = goal;
      setGoals(updated);
    } else {
      setGoals([...goals, goal]);
    }
    await savePersonalGoal(currentUser.uid, goal);

    if (initialAction) {
      setActions([initialAction, ...actions]);
      await savePersonalAction(currentUser.uid, initialAction);
    }
  };

  const handleUpdateGoalStatus = async (goalId: string, status: GoalStatus) => {
    if (!currentUser) return;
    const updated = goals.map((g) => (g.id === goalId ? { ...g, status, updatedAt: new Date().toISOString() } : g));
    setGoals(updated);
    const target = goals.find((g) => g.id === goalId);
    if (target) {
      await savePersonalGoal(currentUser.uid, { ...target, status, updatedAt: new Date().toISOString() });
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!currentUser) return;
    setGoals(goals.filter((g) => g.id !== goalId));
    await deletePersonalGoal(currentUser.uid, goalId);
  };

  // Review
  const handleSaveReview = async (review: WeeklyReviewData) => {
    if (!currentUser) return;
    const idx = reviews.findIndex((r) => r.id === review.id);
    if (idx >= 0) {
      const updated = [...reviews];
      updated[idx] = review;
      setReviews(updated);
    } else {
      setReviews([review, ...reviews]);
    }
    await saveWeeklyReview(currentUser.uid, review);
  };

  // Wellbeing
  const handleSaveFinancialPlan = async (plan: FinancialPlanData) => {
    if (!currentUser) return;
    setFinancialPlan(plan);
    await saveWellbeingPlan(currentUser.uid, 'financial', plan);
  };

  const handleSaveHealthPlan = async (plan: HealthPlanData) => {
    if (!currentUser) return;
    setHealthPlan(plan);
    await saveWellbeingPlan(currentUser.uid, 'health', plan);
  };

  // Team
  const handleSavePriority = async (priority: TeamPriorityItem) => {
    if (!team) return;
    const idx = priorities.findIndex((p) => p.id === priority.id);
    if (idx >= 0) {
      const updated = [...priorities];
      updated[idx] = priority;
      setPriorities(updated);
    } else {
      setPriorities([...priorities, priority]);
    }
    await saveTeamPriority(team.id, priority);
  };

  const handleSaveCharter = async (newCharter: TeamCharterData) => {
    if (!team) return;
    setCharter(newCharter);
    await saveTeamCharter(team.id, newCharter);
  };

  const handlePostCircleCommitment = async (text: string) => {
    if (!team || !currentUser) return;
    const now = new Date().toISOString();
    const post: AccountabilityCirclePost = {
      id: 'post-' + Date.now(),
      teamId: team.id,
      userId: currentUser.uid,
      userName: profile?.displayName || currentUser.email?.split('@')[0] || 'Member',
      commitmentText: text,
      checkInStatus: 'on_track',
      encouragements: [],
      updatedAt: now,
    };
    setCirclePosts([post, ...circlePosts]);
    await saveCirclePost(team.id, post);
  };

  const handleSendEncouragement = async (postId: string, text: string) => {
    if (!team || !currentUser) return;
    const now = new Date().toISOString();
    const updated = circlePosts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          encouragements: [
            ...(p.encouragements || []),
            {
              fromName: profile?.displayName || currentUser.email?.split('@')[0] || 'Peer',
              text,
              timestamp: now,
            },
          ],
        };
      }
      return p;
    });
    setCirclePosts(updated);
    const target = updated.find((p) => p.id === postId);
    if (target) {
      await saveCirclePost(team.id, target);
    }
  };

  // Account
  const handleUpdateProfile = async (updated: UserProfileData) => {
    setProfile(updated);
    await saveUserProfile(updated);
  };

  const handleExportData = () => {
    const fullData = {
      exportTimestamp: new Date().toISOString(),
      profile,
      goals,
      actions,
      reviews,
      financialPlan,
      healthPlan,
      team,
      priorities,
    };
    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-reset-companion-${profile?.displayName || 'export'}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleWipeData = async () => {
    if (!currentUser) return;
    await wipeUserData(currentUser.uid);
    setGoals([]);
    setActions([]);
    setReviews([]);
    setFinancialPlan(null);
    setHealthPlan(null);
    await signOut(auth);
    onBackToPublic();
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onBackToPublic();
  };

  // LOADING SCREEN
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex flex-col items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-[#542F3A] animate-spin mb-3" />
        <p className="font-serif text-lg font-bold text-[#542F3A]">The Reset</p>
        <p className="text-xs text-stone-500">Checking authenticated session...</p>
      </div>
    );
  }

  // GATE: NOT SIGNED IN
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex flex-col justify-between p-4 sm:p-8 selection:bg-[#542F3A] selection:text-white">
        {/* Top return */}
        <div className="max-w-md mx-auto w-full pt-4">
          <button
            onClick={onBackToPublic}
            type="button"
            className="text-xs font-semibold uppercase tracking-wider text-stone-600 hover:text-stone-900 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>← Back to Public Website</span>
          </button>
        </div>

        {/* Auth Gate Card */}
        <div className="max-w-md mx-auto w-full my-auto py-8">
          <div className="p-8 sm:p-10 rounded-3xl bg-white border border-stone-200/90 shadow-xl text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#542F3A] border-2 border-[#D8B985]/60 flex items-center justify-center mx-auto shadow-md p-1">
              <img
                src="/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png"
                alt="The Reset official logo"
                className="w-14 h-14 object-contain rounded-full"
              />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C96B4B]">
                The Reset Platform
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#542F3A] mt-1">
                My Reset
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 font-normal mt-2 leading-relaxed">
                Small steps. Clear priorities. A life that moves forward.
              </p>
            </div>

            <p className="text-xs text-stone-500 font-normal border-y border-stone-100 py-3">
              Sign in to access your personal action plan, 90-day continuity goals, communities, and accountability circles.
            </p>

            <button
              onClick={() => setAuthModalOpen(true)}
              type="button"
              className="w-full py-4 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <span>Sign In / Enter My Reset</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-stone-500">
              <ShieldCheck className="w-4 h-4 text-[#542F3A]" />
              <span>Zero data sharing with advertisers or sponsors.</span>
            </div>
          </div>
        </div>

        <CompanionAuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => setAuthModalOpen(false)}
        />

        <div className="text-center text-[11px] text-stone-400 pb-4">
          The Reset — Q4 Edition • Protected Environment
        </div>
      </div>
    );
  }

  // GATE: ONBOARDING REQUIRED
  if (!profile || !profile.onboardingComplete) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
        <CompanionOnboardingModal
          userId={currentUser.uid}
          email={currentUser.email || ''}
          displayName={currentUser.displayName || ''}
          onComplete={(newProfile) => {
            setProfile(newProfile);
            loadUserData(currentUser.uid, currentUser.email || '');
          }}
        />
      </div>
    );
  }

  // MAIN AUTHENTICATED COMPANION EXPERIENCE
  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#292725] flex flex-col pb-20 md:pb-12 selection:bg-[#542F3A] selection:text-[#F7F2EA]">
      {/* Top Navigation */}
      <CompanionNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        profile={profile}
        onBackToPublic={onBackToPublic}
        onSignOut={handleSignOut}
      />

      {/* Main View Area */}
      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 flex-1">
        {activeTab === 'home' && (
          <HomeDashboard
            profile={profile}
            activeNextAction={activeNextAction}
            upcomingActions={actions.filter((a) => a.id !== activeNextAction?.id)}
            goals={goals}
            onCompleteAction={handleCompleteAction}
            onRescheduleAction={handleRescheduleAction}
            onMakeSmaller={handleMakeSmaller}
            onRecordHelp={handleRecordHelp}
            onOpenRecovery={() => setRecoveryModalOpen(true)}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
            }}
            onAddNewAction={() => {
              setNewActionGoalId(goals[0]?.id || '');
              setAddActionModalOpen(true);
            }}
          />
        )}

        {(activeTab === 'plan' || activeTab === 'my-reset' || activeTab === 'review' || activeTab === 'wellbeing') && (
          <MyPlanView
            userId={currentUser.uid}
            goals={goals}
            actions={actions}
            reviews={reviews}
            financialPlan={financialPlan}
            healthPlan={healthPlan}
            onOpenCreateGoal={() => {
              setEditingGoal(null);
              setGoalWizardOpen(true);
            }}
            onEditGoal={(g) => {
              setEditingGoal(g);
              setGoalWizardOpen(true);
            }}
            onUpdateGoalStatus={handleUpdateGoalStatus}
            onDeleteGoal={handleDeleteGoal}
            onAddAction={(goalId) => {
              setNewActionGoalId(goalId || goals[0]?.id || '');
              setAddActionModalOpen(true);
            }}
            onToggleActionComplete={async (actId) => {
              const act = actions.find((a) => a.id === actId);
              if (act?.completed) {
                const now = new Date().toISOString();
                setActions(actions.map((a) => (a.id === actId ? { ...a, completed: false, completedAt: undefined } : a)));
                await savePersonalAction(currentUser.uid, { ...act, completed: false, completedAt: undefined, updatedAt: now });
              } else {
                await handleCompleteAction(actId);
              }
            }}
            onSetAsNextStep={handleSetAsNextStep}
            onDeleteAction={handleDeleteAction}
            onSaveReview={handleSaveReview}
            onSaveFinancialPlan={handleSaveFinancialPlan}
            onSaveHealthPlan={handleSaveHealthPlan}
          />
        )}

        {(activeTab === 'community' || activeTab === 'our-reset') && (
          <CommunityView
            userId={currentUser.uid}
            profile={profile}
            team={team}
            priorities={priorities}
            charter={charter}
            circlePosts={circlePosts}
            onSavePriority={handleSavePriority}
            onSaveCharter={handleSaveCharter}
            onPostCircleCommitment={handlePostCircleCommitment}
            onSendEncouragement={handleSendEncouragement}
          />
        )}

        {(activeTab === 'profile' || activeTab === 'account') && (
          <AccountPrivacyView
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onExportData={handleExportData}
            onWipeData={handleWipeData}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {/* 90-DAY GOAL BUILDER MODAL */}
      <GoalCreationWizard
        userId={currentUser.uid}
        isOpen={goalWizardOpen}
        onClose={() => {
          setGoalWizardOpen(false);
          setEditingGoal(null);
        }}
        onSaveGoal={handleSaveGoal}
        editingGoal={editingGoal}
      />

      {/* THE RESET RECOVERY FLOW MODAL */}
      <RecoveryFlowModal
        isOpen={recoveryModalOpen}
        onClose={() => setRecoveryModalOpen(false)}
        action={activeNextAction}
        goals={goals}
        onReschedule={handleRescheduleAction}
        onMakeSmaller={handleMakeSmaller}
        onPauseGoal={async (goalId) => {
          await handleUpdateGoalStatus(goalId, 'paused');
        }}
        onReviseGoal={async (goalId, newTitle) => {
          const g = goals.find((item) => item.id === goalId);
          if (g) {
            await handleSaveGoal({ ...g, title: newTitle, updatedAt: new Date().toISOString() });
          }
        }}
      />

      {/* ADD ACTION MODAL */}
      {addActionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleCreateNewActionSubmit}
            className="w-full max-w-md bg-[#FAF8F5] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#151817]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl font-bold">Add New Action</h3>
              <button
                type="button"
                onClick={() => setAddActionModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Action Description
                </label>
                <input
                  type="text"
                  required
                  value={newActionTitle}
                  onChange={(e) => setNewActionTitle(e.target.value)}
                  placeholder="e.g. Call accountant or complete 20 min walk"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Connect to 90-Day Goal (Optional)
                </label>
                <select
                  value={newActionGoalId}
                  onChange={(e) => setNewActionGoalId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                >
                  <option value="">General Reset Action</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={newActionDueDate}
                  onChange={(e) => setNewActionDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setAddActionModalOpen(false)}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer transition-colors"
              >
                Create Action
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
