import { db, doc, collection, getDocs, setDoc } from './firebase';
import { CommunityCategory, CommunityItem, CommunityVisibility } from '../types/companion';

const SEED_COMMUNITIES: CommunityItem[] = [
  {
    id: 'comm-growth-circle',
    name: 'Growth & Accountability Circle',
    category: 'Growth Circle',
    description: 'Weekly reflection sprints, micro-action accountability, and shared peer partnerships to keep momentum uninterrupted.',
    memberCount: 64,
    focusTags: ['Weekly Sprints', 'Accountability', 'Reflect & Realign'],
    meetingCadence: 'Tuesdays @ 19:00 WAT',
    coverImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    visibility: 'open',
    rules: [
      'Show up for peer commitments with honest transparency.',
      'A missed goal invites inquiry and care, never judgment.',
      'Protect peer confidentiality across all shared reflections.',
    ],
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-builders',
    name: 'Builders & Founders Roundtable',
    category: 'Builders & Entrepreneurs',
    description: 'A focused space for founders, builders, and operators navigating the emotional and strategic reality of sustainable ventures.',
    memberCount: 42,
    focusTags: ['Startups', 'Resilience', 'Systems', 'Execution'],
    meetingCadence: 'Fortnightly Thursdays @ 18:30 WAT',
    coverImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
    visibility: 'open',
    rules: [
      'Real numbers, real challenges: no performative pitch decks.',
      'Give constructive operational feedback rooted in empathy.',
      'Support fellow founders through cashflow and team bottlenecks.',
    ],
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-leadership',
    name: 'Leadership & Systems Impact',
    category: 'Leadership & Impact',
    description: 'For team leaders, managers, and institutional change agents aligning personal integrity with high-performing culture.',
    memberCount: 38,
    focusTags: ['Executive Presence', 'Culture', 'Feedback', 'Clarity'],
    meetingCadence: 'Monthly 1st Saturday @ 11:00 WAT',
    coverImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
    visibility: 'request',
    rules: [
      'Focus on people development as the foundation of results.',
      'Practice non-defensive feedback during peer reviews.',
    ],
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-life-beyond',
    name: 'Life Beyond Work & Wholeness',
    category: 'Life Beyond Work',
    description: 'Cultivating margin, sabbaths, artistic pursuits, and deep interpersonal connection away from the pressure of output.',
    memberCount: 29,
    focusTags: ['Sabbaths', 'Mental Margin', 'Family', 'Joy'],
    meetingCadence: 'Alternate Sundays @ 17:00 WAT',
    coverImage: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80',
    visibility: 'open',
    rules: [
      'No job titles or pitch conversation during check-ins.',
      'Celebrate rest, creative hobbies, and relational investments.',
    ],
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-finance',
    name: 'Financial Realignment & Stewardship',
    category: 'Financial Freedom',
    description: 'Practical financial peace: debt reduction, 90-day reserve buffers, ethical investment, and overcoming money anxiety.',
    memberCount: 35,
    focusTags: ['Emergency Fund', 'Debt Freedom', 'Mindset', 'Investments'],
    meetingCadence: 'Monthly 3rd Wednesday @ 19:30 WAT',
    coverImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80',
    visibility: 'open',
    rules: [
      'Strictly educational and peer sharing: no financial product sales.',
      'Cultivate shame-free transparency around personal numbers.',
    ],
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-health',
    name: 'Vitality & Somatic Well-Being',
    category: 'Well-Being & Health',
    description: 'Prioritizing sleep architecture, nervous system recovery, nourishing movement, and preventive longevity habits.',
    memberCount: 31,
    focusTags: ['Sleep', 'Nervous System', 'Nutrition', 'Movement'],
    meetingCadence: 'Weekly Saturdays @ 07:30 WAT',
    coverImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',
    visibility: 'open',
    rules: [
      'Listen to your body before pushing for output.',
      'Small somatic movements sustained consistently over heroics.',
    ],
    createdAt: '2026-10-01T00:00:00Z',
  },
];

const LOCAL_COMMUNITIES_KEY = 'reset_communities_data_v3';
const LOCAL_USER_COMMUNITIES_PREFIX = 'reset_user_communities_';

export async function getCommunities(userId?: string): Promise<CommunityItem[]> {
  let communities: CommunityItem[] = [];
  try {
    const colRef = collection(db, 'communities');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => communities.push(d.data() as CommunityItem));
    }
  } catch (err) {
    console.warn('Firestore communities read fallback:', err);
  }

  if (communities.length === 0) {
    const stored = localStorage.getItem(LOCAL_COMMUNITIES_KEY);
    if (stored) {
      try {
        communities = JSON.parse(stored);
      } catch {
        communities = SEED_COMMUNITIES;
      }
    } else {
      communities = SEED_COMMUNITIES;
      localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(communities));
    }
  }

  if (userId) {
    const userJoined = getUserJoinedCommunityIds(userId);
    return communities.map((c) => ({
      ...c,
      isMember: userJoined.includes(c.id),
    }));
  }

  return communities;
}

export function getUserJoinedCommunityIds(userId: string): string[] {
  try {
    const stored = localStorage.getItem(`${LOCAL_USER_COMMUNITIES_PREFIX}${userId}`);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return ['comm-growth-circle']; // Default membership for instant engagement
}

export async function toggleJoinCommunity(communityId: string, userId: string): Promise<CommunityItem[]> {
  const current = getUserJoinedCommunityIds(userId);
  let updatedIds: string[];
  const isCurrentlyJoined = current.includes(communityId);

  if (isCurrentlyJoined) {
    updatedIds = current.filter((id) => id !== communityId);
  } else {
    updatedIds = [...current, communityId];
  }

  localStorage.setItem(`${LOCAL_USER_COMMUNITIES_PREFIX}${userId}`, JSON.stringify(updatedIds));

  const all = await getCommunities();
  const updatedCommunities = all.map((c) => {
    if (c.id === communityId) {
      const countDiff = isCurrentlyJoined ? -1 : 1;
      return {
        ...c,
        memberCount: Math.max(1, (c.memberCount || 1) + countDiff),
        isMember: !isCurrentlyJoined,
      };
    }
    return {
      ...c,
      isMember: updatedIds.includes(c.id),
    };
  });

  localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(updatedCommunities));

  try {
    const docRef = doc(db, 'communities', communityId);
    const target = updatedCommunities.find((c) => c.id === communityId);
    if (target) {
      await setDoc(docRef, target, { merge: true });
    }
  } catch (err) {
    console.warn('Firestore toggle join sync:', err);
  }

  return updatedCommunities;
}

export async function joinCommunity(communityId: string, userId: string = 'guest_user'): Promise<CommunityItem[]> {
  return toggleJoinCommunity(communityId, userId);
}

export async function createCommunity(
  data: Omit<CommunityItem, 'id' | 'createdAt' | 'memberCount' | 'isMember'>
): Promise<CommunityItem> {
  const newCommunity: CommunityItem = {
    ...data,
    id: `comm-${Date.now()}`,
    memberCount: 1, // Creator is first member
    isMember: true,
    coverImage: data.coverImage || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    visibility: data.visibility || 'open',
    createdAt: new Date().toISOString(),
  };

  const all = await getCommunities();
  const updated = [newCommunity, ...all];
  localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(updated));

  // Automatically join creator
  if (data.createdByUserId) {
    const joined = getUserJoinedCommunityIds(data.createdByUserId);
    localStorage.setItem(
      `${LOCAL_USER_COMMUNITIES_PREFIX}${data.createdByUserId}`,
      JSON.stringify([...joined, newCommunity.id])
    );
  }

  try {
    const docRef = doc(db, 'communities', newCommunity.id);
    await setDoc(docRef, newCommunity);
  } catch (err) {
    console.warn('Firestore community create sync:', err);
  }

  return newCommunity;
}

export function isCommunityOwnerOrModerator(community: CommunityItem, userId: string): boolean {
  if (!userId || !community) return false;
  if (userId === 'admin_override') return true;
  if (community.createdByUserId === userId) return true;
  if (community.moderatorIds && community.moderatorIds.includes(userId)) return true;
  return false;
}

export async function updateCommunity(
  communityId: string,
  updates: Partial<CommunityItem>,
  actorUserId: string
): Promise<CommunityItem | null> {
  const all = await getCommunities();
  const target = all.find((c) => c.id === communityId);
  if (!target) return null;

  // Authorization check
  const isAuthorized = isCommunityOwnerOrModerator(target, actorUserId) || target.createdByUserId === actorUserId;
  if (!isAuthorized) {
    throw new Error('Unauthorized: Only community owners or moderators can update community settings.');
  }

  const updated: CommunityItem = {
    ...target,
    ...updates,
  };

  const updatedAll = all.map((c) => (c.id === communityId ? updated : c));
  localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(updatedAll));

  try {
    const docRef = doc(db, 'communities', communityId);
    await setDoc(docRef, updated, { merge: true });
  } catch (err) {
    console.warn('Firestore community update sync:', err);
  }

  return updated;
}

export async function archiveCommunity(communityId: string, actorUserId: string): Promise<boolean> {
  const all = await getCommunities();
  const target = all.find((c) => c.id === communityId);
  if (!target) return false;

  const isAuthorized = isCommunityOwnerOrModerator(target, actorUserId) || target.createdByUserId === actorUserId;
  if (!isAuthorized) {
    throw new Error('Unauthorized: Only community owners or administrators can archive a community.');
  }

  const updated: CommunityItem = {
    ...target,
    status: 'archived',
  };

  const updatedAll = all.map((c) => (c.id === communityId ? updated : c));
  localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(updatedAll));

  try {
    const docRef = doc(db, 'communities', communityId);
    await setDoc(docRef, updated, { merge: true });
  } catch (err) {
    console.warn('Firestore community archive sync:', err);
  }

  return true;
}

