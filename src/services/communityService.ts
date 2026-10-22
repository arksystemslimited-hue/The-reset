import { db, doc, collection, getDoc, getDocs, setDoc, updateDoc } from './firebase';
import { CommunityCategory, CommunityItem, CommunityProposal } from '../types/companion';

const SEED_COMMUNITIES: CommunityItem[] = [
  {
    id: 'comm-growth-circle',
    name: 'Growth & Accountability Circle',
    category: 'Growth Circle',
    description: 'Weekly reflection sprints, micro-action accountability, and shared peer partnerships to keep momentum uninterrupted.',
    memberCount: 64,
    focusTags: ['Weekly Sprints', 'Accountability', 'Reflect & Realign'],
    meetingCadence: 'Tuesdays @ 19:00 WAT',
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-builders',
    name: 'Builders & Founders Roundtable',
    category: 'Builders & Entrepreneurs',
    description: 'A focused space for founders, builders, and operators navigating the emotional and strategic reality of building sustainable ventures.',
    memberCount: 42,
    focusTags: ['Startups', 'Resilience', 'Systems', 'Execution'],
    meetingCadence: 'Fortnightly Thursdays @ 18:30 WAT',
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'comm-leadership',
    name: 'Leadership & Systems Impact',
    category: 'Leadership & Impact',
    description: 'For team leaders, managers, and institutional change agents aligning personal integrity with high-performing organizational culture.',
    memberCount: 38,
    focusTags: ['Executive Presence', 'Culture', 'Feedback', 'Strategic Clarity'],
    meetingCadence: 'Monthly 1st Saturday @ 11:00 WAT',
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
    createdAt: '2026-10-01T00:00:00Z',
  },
];

const LOCAL_COMMUNITIES_KEY = 'reset_communities_data';
const LOCAL_USER_COMMUNITIES_PREFIX = 'reset_user_communities_';
const LOCAL_PROPOSALS_KEY = 'reset_community_proposals';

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

  // Update member count in communities list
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

  // Sync with Firestore if possible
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

export async function proposeCommunity(
  proposalData: Omit<CommunityProposal, 'id' | 'createdAt' | 'supportCount' | 'status'>
): Promise<CommunityProposal> {
  const newProposal: CommunityProposal = {
    ...proposalData,
    id: `prop-${Date.now()}`,
    supportCount: 1,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const currentProposals = await getCommunityProposals();
  const updated = [newProposal, ...currentProposals];
  localStorage.setItem(LOCAL_PROPOSALS_KEY, JSON.stringify(updated));

  // Also automatically register as a new community marked as proposed so users immediately see it
  const newCommunity: CommunityItem = {
    id: `comm-proposed-${newProposal.id}`,
    name: newProposal.name,
    category: newProposal.category,
    description: newProposal.rationale,
    memberCount: 1,
    focusTags: ['Member Proposed', 'Forming'],
    meetingCadence: 'Cadence decided by cohort',
    isProposed: true,
    createdBy: newProposal.proposedByName,
    createdAt: newProposal.createdAt,
  };

  const all = await getCommunities();
  const updatedCommunities = [newCommunity, ...all];
  localStorage.setItem(LOCAL_COMMUNITIES_KEY, JSON.stringify(updatedCommunities));

  return newProposal;
}

export async function getCommunityProposals(): Promise<CommunityProposal[]> {
  try {
    const stored = localStorage.getItem(LOCAL_PROPOSALS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // fallback
  }
  return [];
}
