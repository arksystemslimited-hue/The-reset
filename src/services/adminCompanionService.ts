import {
  db,
  doc,
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  UserProfileData,
  TeamData,
  TeamPriorityItem,
  TeamCharterData,
  AccountabilityCirclePost,
  GatheringItem,
  CommonsResourceItem,
} from '../types/companion';
import { isVerifiedFirebaseAdmin } from './registrationService';
import { recordAuditLog } from './articleService';
import { getGatherings } from './gatheringService';
import { getCommonsResources } from './commonsService';

export interface AdminTeamOverview {
  team: TeamData;
  priorities: TeamPriorityItem[];
  charter: TeamCharterData | null;
  circlePosts: AccountabilityCirclePost[];
}

const LOCAL_GATHERINGS_KEY = 'reset_gatherings_data_v3';
const LOCAL_COMMONS_KEY = 'reset_commons_resources_v2';

// -------------------------------------------------------------
// MyReset App Users Directory (/users collection + local fallback)
// -------------------------------------------------------------
export async function fetchAllMyResetUsers(): Promise<UserProfileData[]> {
  const byId = new Map<string, UserProfileData>();

  if (isVerifiedFirebaseAdmin()) {
    try {
      const snap = await getDocs(collection(db, 'users'));
      snap.forEach((docSnap) => {
        const d = docSnap.data() as UserProfileData;
        if (d) {
          const uid = d.userId || docSnap.id;
          byId.set(uid, { ...d, userId: uid });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    }
  }

  // Augment with any local profile caches on the same browser when not in Firestore yet
  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('reset_profile_')) {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const parsed = JSON.parse(raw) as UserProfileData;
          const uid = parsed?.userId || key.replace('reset_profile_', '');
          if (uid && !byId.has(uid)) {
            byId.set(uid, { ...parsed, userId: uid });
          }
        }
      }
    } catch {
      // ignore local parse issues
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const tA = new Date(a.lastActiveAt || a.updatedAt || a.createdAt || 0).getTime();
    const tB = new Date(b.lastActiveAt || b.updatedAt || b.createdAt || 0).getTime();
    return tB - tA;
  });
}

export async function adminUpdateMyResetUser(
  userId: string,
  updates: Partial<UserProfileData>,
  actorEmail: string
): Promise<UserProfileData | null> {
  const now = new Date().toISOString();
  const payload: Partial<UserProfileData> = {
    ...updates,
    updatedAt: now,
  };

  if (isVerifiedFirebaseAdmin()) {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, payload, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  }

  // Also keep localStorage cache in sync if present
  let mergedLocal: UserProfileData | null = null;
  if (typeof window !== 'undefined') {
    try {
      const key = `reset_profile_${userId}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as UserProfileData;
        mergedLocal = { ...parsed, ...payload, userId };
        localStorage.setItem(key, JSON.stringify(mergedLocal));
      }
    } catch {
      // non-blocking
    }
  }

  await recordAuditLog(
    'admin_update_myreset_user',
    userId,
    `Updated MyReset profile (${Object.keys(updates).join(', ')}) for user ${userId}`,
    actorEmail
  );

  return mergedLocal;
}

// -------------------------------------------------------------
// Teams & Our Reset Overview (/teams + subcollections)
// -------------------------------------------------------------
export async function fetchAllTeamsOverview(): Promise<AdminTeamOverview[]> {
  const teamMap = new Map<string, TeamData>();

  if (isVerifiedFirebaseAdmin()) {
    try {
      const teamsSnap = await getDocs(collection(db, 'teams'));
      teamsSnap.forEach((docSnap) => {
        const d = docSnap.data() as TeamData;
        if (d) {
          teamMap.set(d.id || docSnap.id, { ...d, id: d.id || docSnap.id });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'teams');
    }
  }

  // Include local cached teams (e.g. 'team-alpha') if not returned from Firestore
  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('reset_team_')) {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const parsed = JSON.parse(raw) as TeamData;
          const tid = parsed?.id || key.replace('reset_team_', '');
          if (tid && !teamMap.has(tid)) {
            teamMap.set(tid, { ...parsed, id: tid });
          }
        }
      }
    } catch {
      // ignore
    }
  }

  // Always check 'team-alpha' as fallback if local priorities exist
  if (teamMap.size === 0 && typeof window !== 'undefined') {
    const alphaPriorities = localStorage.getItem('reset_priorities_team-alpha');
    const alphaCharter = localStorage.getItem('reset_charter_team-alpha');
    const alphaCircles = localStorage.getItem('reset_circles_team-alpha');
    if (alphaPriorities || alphaCharter || alphaCircles) {
      teamMap.set('team-alpha', {
        id: 'team-alpha',
        name: 'Our Reset Collective',
        cohortCode: 'RESET-ALPHA',
        cohortName: 'Foundational Cohort',
        ownerId: 'system',
        memberNames: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  const results: AdminTeamOverview[] = [];

  for (const team of teamMap.values()) {
    let priorities: TeamPriorityItem[] = [];
    let charter: TeamCharterData | null = null;
    let circlePosts: AccountabilityCirclePost[] = [];

    if (isVerifiedFirebaseAdmin()) {
      try {
        const [pSnap, cSnap, cpSnap] = await Promise.all([
          getDocs(collection(db, 'teams', team.id, 'priorities')),
          getDocs(collection(db, 'teams', team.id, 'charter')),
          getDocs(collection(db, 'teams', team.id, 'circles')),
        ]);
        pSnap.forEach((d) => priorities.push(d.data() as TeamPriorityItem));
        cSnap.forEach((d) => {
          if (!charter || d.id === 'current') {
            charter = d.data() as TeamCharterData;
          }
        });
        cpSnap.forEach((d) => circlePosts.push(d.data() as AccountabilityCirclePost));
      } catch {
        // non-blocking subcollection read
      }
    }

    if (priorities.length === 0 && typeof window !== 'undefined') {
      try {
        const local = localStorage.getItem(`reset_priorities_${team.id}`);
        if (local) priorities = JSON.parse(local);
      } catch {}
    }
    if (!charter && typeof window !== 'undefined') {
      try {
        const local = localStorage.getItem(`reset_charter_${team.id}`);
        if (local) charter = JSON.parse(local);
      } catch {}
    }
    if (circlePosts.length === 0 && typeof window !== 'undefined') {
      try {
        const local = localStorage.getItem(`reset_circles_${team.id}`);
        if (local) circlePosts = JSON.parse(local);
      } catch {}
    }

    results.push({
      team,
      priorities,
      charter,
      circlePosts: circlePosts.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    });
  }

  return results;
}

// -------------------------------------------------------------
// Gatherings & Events Oversight (/gatherings)
// -------------------------------------------------------------
export async function fetchAdminGatherings(): Promise<GatheringItem[]> {
  const list = await getGatherings();
  return [...list].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

export async function saveAdminGathering(
  gathering: Partial<GatheringItem> & { title: string; date: string; time: string; location: string },
  actorEmail: string
): Promise<GatheringItem> {
  const existingList = await getGatherings();
  const now = new Date().toISOString();
  const id = gathering.id || `gath-${Date.now()}`;
  const existing = existingList.find((g) => g.id === id);

  const saved: GatheringItem = {
    id,
    title: gathering.title.trim(),
    shortSummary: gathering.shortSummary?.trim() || gathering.description?.slice(0, 110) || '',
    type: gathering.type || 'virtual',
    date: gathering.date,
    time: gathering.time,
    timezone: gathering.timezone || 'EAT (UTC+3)',
    location: gathering.location.trim(),
    virtualLink: gathering.virtualLink?.trim() || undefined,
    description: gathering.description?.trim() || gathering.shortSummary?.trim() || '',
    coverImage:
      gathering.coverImage?.trim() ||
      existing?.coverImage ||
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
    hostName: gathering.hostName?.trim() || 'The Reset Facilitators',
    hostRole: gathering.hostRole?.trim() || 'Community Host',
    category: gathering.category || 'General Cohort',
    maxCapacity: gathering.maxCapacity ? Number(gathering.maxCapacity) : undefined,
    attendeeCount: gathering.attendeeCount ?? existing?.attendeeCount ?? 0,
    status: gathering.status || 'published',
    tags: gathering.tags || [gathering.type === 'in_person' ? 'In-Person' : 'Virtual'],
    createdAt: existing?.createdAt || now,
  };

  const nextList = existing
    ? existingList.map((g) => (g.id === id ? saved : g))
    : [saved, ...existingList];

  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_GATHERINGS_KEY, JSON.stringify(nextList));
  }

  if (isVerifiedFirebaseAdmin()) {
    try {
      await setDoc(doc(db, 'gatherings', saved.id), saved, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `gatherings/${saved.id}`);
    }
  }

  await recordAuditLog(
    existing ? 'admin_update_gathering' : 'admin_create_gathering',
    saved.id,
    `${existing ? 'Updated' : 'Created'} gathering "${saved.title}" (${saved.status})`,
    actorEmail
  );

  return saved;
}

export async function deleteAdminGathering(gatheringId: string, actorEmail: string): Promise<void> {
  const existingList = await getGatherings();
  const target = existingList.find((g) => g.id === gatheringId);
  const nextList = existingList.filter((g) => g.id !== gatheringId);

  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_GATHERINGS_KEY, JSON.stringify(nextList));
  }

  if (isVerifiedFirebaseAdmin()) {
    try {
      await deleteDoc(doc(db, 'gatherings', gatheringId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gatherings/${gatheringId}`);
    }
  }

  await recordAuditLog(
    'admin_delete_gathering',
    gatheringId,
    `Deleted gathering "${target?.title || gatheringId}"`,
    actorEmail
  );
}

// -------------------------------------------------------------
// The Commons Library Oversight (/commons_resources)
// -------------------------------------------------------------
export async function fetchAdminCommonsResources(): Promise<CommonsResourceItem[]> {
  const list = await getCommonsResources();
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function deleteAdminCommonsResource(resourceId: string, actorEmail: string): Promise<void> {
  const existingList = await getCommonsResources();
  const target = existingList.find((r) => r.id === resourceId);
  const nextList = existingList.filter((r) => r.id !== resourceId);

  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_COMMONS_KEY, JSON.stringify(nextList));
  }

  if (isVerifiedFirebaseAdmin()) {
    try {
      await deleteDoc(doc(db, 'commons_resources', resourceId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `commons_resources/${resourceId}`);
    }
  }

  await recordAuditLog(
    'admin_delete_commons_resource',
    resourceId,
    `Removed Commons resource "${target?.title || resourceId}"`,
    actorEmail
  );
}
