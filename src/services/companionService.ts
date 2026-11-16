import {
  db,
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  UserProfileData,
  UserActivityStats,
  PersonalGoalItem,
  PersonalActionItem,
  WeeklyReviewData,
  FinancialPlanData,
  HealthPlanData,
  TeamData,
  TeamPriorityItem,
  TeamCharterData,
  AccountabilityCirclePost,
} from '../types/companion';

// User Profile
export async function getUserProfile(userId: string): Promise<UserProfileData | null> {
  const path = `users/${userId}`;
  try {
    const docRef = doc(db, 'users', userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserProfileData;
    }
    // Fallback to local storage if present
    const local = localStorage.getItem(`reset_profile_${userId}`);
    return local ? JSON.parse(local) : null;
  } catch (error) {
    console.warn('Falling back to local profile store due to:', error);
    const local = localStorage.getItem(`reset_profile_${userId}`);
    return local ? JSON.parse(local) : null;
  }
}

export async function saveUserProfile(profile: UserProfileData): Promise<void> {
  const path = `users/${profile.userId}`;
  // Save locally first for instant responsiveness
  localStorage.setItem(`reset_profile_${profile.userId}`, JSON.stringify(profile));
  try {
    const docRef = doc(db, 'users', profile.userId);
    await setDoc(docRef, profile, { merge: true });
  } catch (error) {
    console.warn('Firestore profile sync note:', error);
    // Don't break user experience if offline
  }
}

export async function syncUserActivityStats(
  userId: string,
  stats: UserActivityStats
): Promise<void> {
  if (!userId) return;
  const now = stats.updatedAt || new Date().toISOString();
  try {
    const local = localStorage.getItem(`reset_profile_${userId}`);
    if (local) {
      const parsed = JSON.parse(local) as UserProfileData;
      localStorage.setItem(
        `reset_profile_${userId}`,
        JSON.stringify({
          ...parsed,
          lastActiveAt: now,
          activityStats: stats,
        })
      );
    }
  } catch {
    // non-blocking cache update
  }

  try {
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, {
      lastActiveAt: now,
      activityStats: stats,
      updatedAt: now,
    });
  } catch {
    // Non-blocking if profile document hasn't been created yet or user is offline
  }
}

// Personal Goals
export async function getPersonalGoals(userId: string): Promise<PersonalGoalItem[]> {
  const path = `users/${userId}/goals`;
  try {
    const colRef = collection(db, 'users', userId, 'goals');
    const snap = await getDocs(colRef);
    const items: PersonalGoalItem[] = [];
    snap.forEach((d) => items.push(d.data() as PersonalGoalItem));
    if (items.length > 0) {
      localStorage.setItem(`reset_goals_${userId}`, JSON.stringify(items));
      return items;
    }
    const local = localStorage.getItem(`reset_goals_${userId}`);
    return local ? JSON.parse(local) : [];
  } catch (error) {
    console.warn('Goals read from cache:', error);
    const local = localStorage.getItem(`reset_goals_${userId}`);
    return local ? JSON.parse(local) : [];
  }
}

export async function savePersonalGoal(userId: string, goal: PersonalGoalItem): Promise<void> {
  const path = `users/${userId}/goals/${goal.id}`;
  // Cache update
  const local = localStorage.getItem(`reset_goals_${userId}`);
  let list: PersonalGoalItem[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex((g) => g.id === goal.id);
  if (idx >= 0) list[idx] = goal;
  else list.push(goal);
  localStorage.setItem(`reset_goals_${userId}`, JSON.stringify(list));

  try {
    const docRef = doc(db, 'users', userId, 'goals', goal.id);
    await setDoc(docRef, goal, { merge: true });
  } catch (error) {
    console.warn('Firestore goal save:', error);
  }
}

export async function deletePersonalGoal(userId: string, goalId: string): Promise<void> {
  const local = localStorage.getItem(`reset_goals_${userId}`);
  if (local) {
    const list: PersonalGoalItem[] = JSON.parse(local).filter((g: PersonalGoalItem) => g.id !== goalId);
    localStorage.setItem(`reset_goals_${userId}`, JSON.stringify(list));
  }
  try {
    const docRef = doc(db, 'users', userId, 'goals', goalId);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn('Firestore goal delete:', error);
  }
}

// Personal Actions
export async function getPersonalActions(userId: string): Promise<PersonalActionItem[]> {
  const path = `users/${userId}/actions`;
  try {
    const colRef = collection(db, 'users', userId, 'actions');
    const snap = await getDocs(colRef);
    const items: PersonalActionItem[] = [];
    snap.forEach((d) => items.push(d.data() as PersonalActionItem));
    if (items.length > 0) {
      localStorage.setItem(`reset_actions_${userId}`, JSON.stringify(items));
      return items;
    }
    const local = localStorage.getItem(`reset_actions_${userId}`);
    return local ? JSON.parse(local) : [];
  } catch (error) {
    console.warn('Actions read from cache:', error);
    const local = localStorage.getItem(`reset_actions_${userId}`);
    return local ? JSON.parse(local) : [];
  }
}

export async function savePersonalAction(userId: string, action: PersonalActionItem): Promise<void> {
  const path = `users/${userId}/actions/${action.id}`;
  // Cache update
  const local = localStorage.getItem(`reset_actions_${userId}`);
  let list: PersonalActionItem[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex((a) => a.id === action.id);
  if (idx >= 0) list[idx] = action;
  else list.push(action);
  localStorage.setItem(`reset_actions_${userId}`, JSON.stringify(list));

  try {
    const docRef = doc(db, 'users', userId, 'actions', action.id);
    await setDoc(docRef, action, { merge: true });
  } catch (error) {
    console.warn('Firestore action save:', error);
  }
}

export async function deletePersonalAction(userId: string, actionId: string): Promise<void> {
  const local = localStorage.getItem(`reset_actions_${userId}`);
  if (local) {
    const list: PersonalActionItem[] = JSON.parse(local).filter((a: PersonalActionItem) => a.id !== actionId);
    localStorage.setItem(`reset_actions_${userId}`, JSON.stringify(list));
  }
  try {
    const docRef = doc(db, 'users', userId, 'actions', actionId);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn('Firestore action delete:', error);
  }
}

// Weekly Reviews
export async function getWeeklyReviews(userId: string): Promise<WeeklyReviewData[]> {
  try {
    const colRef = collection(db, 'users', userId, 'reviews');
    const snap = await getDocs(colRef);
    const items: WeeklyReviewData[] = [];
    snap.forEach((d) => items.push(d.data() as WeeklyReviewData));
    if (items.length > 0) {
      localStorage.setItem(`reset_reviews_${userId}`, JSON.stringify(items));
      return items;
    }
    const local = localStorage.getItem(`reset_reviews_${userId}`);
    return local ? JSON.parse(local) : [];
  } catch (error) {
    const local = localStorage.getItem(`reset_reviews_${userId}`);
    return local ? JSON.parse(local) : [];
  }
}

export async function saveWeeklyReview(userId: string, review: WeeklyReviewData): Promise<void> {
  const local = localStorage.getItem(`reset_reviews_${userId}`);
  let list: WeeklyReviewData[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex((r) => r.id === review.id);
  if (idx >= 0) list[idx] = review;
  else list.push(review);
  localStorage.setItem(`reset_reviews_${userId}`, JSON.stringify(list));

  try {
    const docRef = doc(db, 'users', userId, 'reviews', review.id);
    await setDoc(docRef, review, { merge: true });
  } catch (error) {
    console.warn('Firestore review save:', error);
  }
}

// Well-Being (Financial & Health)
export async function getWellbeingPlan<T>(userId: string, type: 'financial' | 'health'): Promise<T | null> {
  try {
    const docRef = doc(db, 'users', userId, 'wellbeing', type);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as T;
    }
    const local = localStorage.getItem(`reset_wellbeing_${type}_${userId}`);
    return local ? JSON.parse(local) : null;
  } catch (error) {
    const local = localStorage.getItem(`reset_wellbeing_${type}_${userId}`);
    return local ? JSON.parse(local) : null;
  }
}

export async function saveWellbeingPlan(userId: string, type: 'financial' | 'health', data: any): Promise<void> {
  localStorage.setItem(`reset_wellbeing_${type}_${userId}`, JSON.stringify(data));
  try {
    const docRef = doc(db, 'users', userId, 'wellbeing', type);
    await setDoc(docRef, data, { merge: true });
  } catch (error) {
    console.warn('Firestore wellbeing save:', error);
  }
}

// Team & Cohort Data
export async function getTeam(teamId: string): Promise<TeamData | null> {
  try {
    const docRef = doc(db, 'teams', teamId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as TeamData;
    }
    const local = localStorage.getItem(`reset_team_${teamId}`);
    return local ? JSON.parse(local) : null;
  } catch (error) {
    const local = localStorage.getItem(`reset_team_${teamId}`);
    return local ? JSON.parse(local) : null;
  }
}

export async function saveTeam(team: TeamData): Promise<void> {
  localStorage.setItem(`reset_team_${team.id}`, JSON.stringify(team));
  try {
    const docRef = doc(db, 'teams', team.id);
    await setDoc(docRef, team, { merge: true });
  } catch (error) {
    console.warn('Firestore team save:', error);
  }
}

// Team Priorities
export async function getTeamPriorities(teamId: string): Promise<TeamPriorityItem[]> {
  try {
    const colRef = collection(db, 'teams', teamId, 'priorities');
    const snap = await getDocs(colRef);
    const items: TeamPriorityItem[] = [];
    snap.forEach((d) => items.push(d.data() as TeamPriorityItem));
    if (items.length > 0) {
      localStorage.setItem(`reset_priorities_${teamId}`, JSON.stringify(items));
      return items;
    }
    const local = localStorage.getItem(`reset_priorities_${teamId}`);
    return local ? JSON.parse(local) : [];
  } catch (error) {
    const local = localStorage.getItem(`reset_priorities_${teamId}`);
    return local ? JSON.parse(local) : [];
  }
}

export async function saveTeamPriority(teamId: string, priority: TeamPriorityItem): Promise<void> {
  const local = localStorage.getItem(`reset_priorities_${teamId}`);
  let list: TeamPriorityItem[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex((p) => p.id === priority.id);
  if (idx >= 0) list[idx] = priority;
  else list.push(priority);
  localStorage.setItem(`reset_priorities_${teamId}`, JSON.stringify(list));

  try {
    const docRef = doc(db, 'teams', teamId, 'priorities', priority.id);
    await setDoc(docRef, priority, { merge: true });
  } catch (error) {
    console.warn('Firestore team priority save:', error);
  }
}

// Team Charter
export async function getTeamCharter(teamId: string): Promise<TeamCharterData | null> {
  try {
    const docRef = doc(db, 'teams', teamId, 'charter', 'current');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as TeamCharterData;
    }
    const local = localStorage.getItem(`reset_charter_${teamId}`);
    return local ? JSON.parse(local) : null;
  } catch (error) {
    const local = localStorage.getItem(`reset_charter_${teamId}`);
    return local ? JSON.parse(local) : null;
  }
}

export async function saveTeamCharter(teamId: string, charter: TeamCharterData): Promise<void> {
  localStorage.setItem(`reset_charter_${teamId}`, JSON.stringify(charter));
  try {
    const docRef = doc(db, 'teams', teamId, 'charter', 'current');
    await setDoc(docRef, charter, { merge: true });
  } catch (error) {
    console.warn('Firestore team charter save:', error);
  }
}

// Accountability Circles
export async function getCirclePosts(teamId: string): Promise<AccountabilityCirclePost[]> {
  try {
    const colRef = collection(db, 'teams', teamId, 'circles');
    const snap = await getDocs(colRef);
    const items: AccountabilityCirclePost[] = [];
    snap.forEach((d) => items.push(d.data() as AccountabilityCirclePost));
    if (items.length > 0) {
      localStorage.setItem(`reset_circles_${teamId}`, JSON.stringify(items));
      return items;
    }
    const local = localStorage.getItem(`reset_circles_${teamId}`);
    return local ? JSON.parse(local) : [];
  } catch (error) {
    const local = localStorage.getItem(`reset_circles_${teamId}`);
    return local ? JSON.parse(local) : [];
  }
}

export async function saveCirclePost(teamId: string, post: AccountabilityCirclePost): Promise<void> {
  const local = localStorage.getItem(`reset_circles_${teamId}`);
  let list: AccountabilityCirclePost[] = local ? JSON.parse(local) : [];
  const idx = list.findIndex((p) => p.id === post.id);
  if (idx >= 0) list[idx] = post;
  else list.push(post);
  localStorage.setItem(`reset_circles_${teamId}`, JSON.stringify(list));

  try {
    const docRef = doc(db, 'teams', teamId, 'circles', post.id);
    await setDoc(docRef, post, { merge: true });
  } catch (error) {
    console.warn('Firestore circle save:', error);
  }
}

// Full Account Data Wipe
export async function wipeUserData(userId: string): Promise<void> {
  // Clear local storage keys
  localStorage.removeItem(`reset_profile_${userId}`);
  localStorage.removeItem(`reset_goals_${userId}`);
  localStorage.removeItem(`reset_actions_${userId}`);
  localStorage.removeItem(`reset_reviews_${userId}`);
  localStorage.removeItem(`reset_wellbeing_financial_${userId}`);
  localStorage.removeItem(`reset_wellbeing_health_${userId}`);

  try {
    await deleteDoc(doc(db, 'users', userId));
  } catch (error) {
    console.warn('Wipe profile warning:', error);
  }
}

// -------------------------------------------------------------
// Real Reminders & Notifications Dispatch
// -------------------------------------------------------------

export interface EmailReminderParams {
  toEmail: string;
  displayName: string;
  actionTitle?: string;
  dueDate?: string;
  goalTitle?: string;
  category?: string;
  isTest?: boolean;
}

export interface WhatsAppReminderParams {
  phone: string;
  displayName: string;
  actionTitle?: string;
  dueDate?: string;
  goalTitle?: string;
  messageType?: 'reminder' | 'test' | 'help';
  note?: string;
}

export async function sendEmailReminder(params: EmailReminderParams): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/companion/send-reminder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return {
        success: false,
        error: data.error || `Server responded with ${res.status}: Failed to send email reminder`,
      };
    }
    return { success: true, messageId: data.messageId };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Network error sending email reminder',
    };
  }
}

export async function sendWhatsAppReminder(params: WhatsAppReminderParams): Promise<{
  success: boolean;
  waUrl?: string;
  deliveredVia?: string;
  error?: string;
  formattedMessage?: string;
}> {
  try {
    const res = await fetch('/api/companion/send-whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return {
        success: false,
        error: data.error || `Server responded with ${res.status}: Failed to format WhatsApp reminder`,
      };
    }
    return {
      success: true,
      waUrl: data.waUrl,
      deliveredVia: data.deliveredVia,
      formattedMessage: data.formattedMessage,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Network error preparing WhatsApp notification',
    };
  }
}
