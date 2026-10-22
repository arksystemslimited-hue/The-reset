import { db, doc, collection, getDocs, setDoc } from './firebase';
import { CommonsResourceItem, CommonsCollection, ResourceType, CommunityCategory } from '../types/companion';

const SEED_RESOURCES: CommonsResourceItem[] = [
  {
    id: 'res-watch-1',
    title: 'The Art of Slowing Down in a Fast World',
    type: 'watch',
    sourceUrl: 'https://www.youtube.com/watch?v=UhfyfB_7i_8',
    authorOrCreator: 'Carl Honoré (TED Talk)',
    shortDescription: 'Why slowing down across key life areas unlocks deeper clarity, relationships, and long-term stamina.',
    recommendation: 'A must-watch during the REFLECT stage. Changed how I view rest from a reward to a requirement.',
    tags: ['Reflection', 'Pace', 'Clarity', 'Rest'],
    category: 'Life Beyond Work',
    coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 52,
    createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'res-watch-2',
    title: 'Building Resilient African Ventures from Ground Zero',
    type: 'watch',
    sourceUrl: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    authorOrCreator: 'African Founders Mastermind',
    shortDescription: 'Practical conversation on operating cashflow, team culture, and emotional resilience in emerging markets.',
    recommendation: 'Grounding insights for builders who feel isolated by the weight of leadership.',
    tags: ['Startups', 'Venture', 'Resilience', 'Systems'],
    category: 'Builders & Entrepreneurs',
    coverImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 46,
    createdAt: '2026-10-05T00:00:00Z',
  },
  {
    id: 'res-listen-1',
    title: 'The Psychology of Money & Building a 90-Day Cash Buffer',
    type: 'listen',
    sourceUrl: 'https://open.spotify.com/episode/psychology-of-money',
    authorOrCreator: 'Morgan Housel with Tim Ferriss',
    shortDescription: 'Doing well with money has a little to do with how smart you are and a lot to do with how you behave.',
    recommendation: 'Essential for REBUILD week. Removes shame around spending and focuses on quiet peace of mind.',
    tags: ['Cashflow', 'Mindset', 'Emergency Fund', 'Runway'],
    category: 'Financial Freedom',
    coverImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 68,
    createdAt: '2026-10-08T00:00:00Z',
  },
  {
    id: 'res-listen-2',
    title: 'Executive Presence & Leading Without Burning Out',
    type: 'listen',
    sourceUrl: 'https://open.spotify.com/episode/leadership-burnout',
    authorOrCreator: 'Jerry Colonna (Reboot Podcast)',
    shortDescription: 'A radical look at fear, self-inquiry, and how our unexamined baggage shapes our leadership style.',
    recommendation: 'Generous and vulnerable. Reminded me that vulnerability is strength when leading a high-stakes team.',
    tags: ['Leadership', 'Boundaries', 'Authenticity'],
    category: 'Leadership & Impact',
    coverImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 39,
    createdAt: '2026-10-10T00:00:00Z',
  },
  {
    id: 'res-read-1',
    title: 'Essentialism: The Disciplined Pursuit of Less',
    type: 'read',
    sourceUrl: 'https://gregmckeown.com/books/essentialism/',
    authorOrCreator: 'Greg McKeown',
    shortDescription: 'The way of the Essentialist isn’t about getting more things done; it’s about getting only the right things done.',
    recommendation: 'Read this right before starting your 90-day plan. Helps you ruthlessly say no to good opportunities.',
    tags: ['Clarity', 'Priorities', 'Focus', '90-Day Plan'],
    category: 'Growth Circle',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 74,
    createdAt: '2026-10-12T00:00:00Z',
  },
  {
    id: 'res-read-2',
    title: 'Why We Sleep: Unlocking the Power of Sleep & Dreams',
    type: 'read',
    sourceUrl: 'https://www.simonandschuster.com/books/Why-We-Sleep/Matthew-Walker/9781501144325',
    authorOrCreator: 'Dr. Matthew Walker',
    shortDescription: 'A neuroscientific deep-dive into sleep architecture and its role in emotional regulation, memory, and longevity.',
    recommendation: 'Made me immediately protect a non-negotiable 7.5-hour sleep window. Completely transformed afternoon energy.',
    tags: ['Sleep', 'Vitality', 'Nervous System', 'Longevity'],
    category: 'Well-Being & Health',
    coverImage: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 58,
    createdAt: '2026-10-14T00:00:00Z',
  },
  {
    id: 'res-explore-1',
    title: 'The 90-Day Personal Operating Canvas',
    type: 'explore',
    sourceUrl: 'https://www.notion.so/templates/personal-operating-canvas',
    authorOrCreator: 'The Reset Framework Labs',
    shortDescription: 'A lightweight quarterly sprint template mapping intentions into 2-week milestones, weekly reviews, and habit trackers.',
    recommendation: 'Our team companion workbook digitized into an actionable Notion board for personal continuity.',
    tags: ['Templates', 'Quarterly Goals', 'Notion', 'Execution'],
    category: 'Growth Circle',
    coverImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 89,
    createdAt: '2026-10-16T00:00:00Z',
  },
  {
    id: 'res-explore-2',
    title: 'Somatic Breathwork & Nervous System Reset Guide',
    type: 'explore',
    sourceUrl: 'https://somaticheritage.org/breath-protocols',
    authorOrCreator: 'Somatic Wellbeing Hub',
    shortDescription: 'Simple 3-minute physiological sigh and box-breathing audio protocols to transition out of fight-or-flight mode.',
    recommendation: 'Use this before opening email or entering high-stakes team reviews. Immediate nervous system reset.',
    tags: ['Health', 'Breathwork', 'Stress Recovery', 'Mindfulness'],
    category: 'Well-Being & Health',
    coverImage: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
    submittedByUserId: 'system',
    submittedByName: 'The Reset Editorial',
    savedCount: 43,
    createdAt: '2026-10-18T00:00:00Z',
  },
];

const SEED_COLLECTIONS: CommonsCollection[] = [
  {
    id: 'col-reflect',
    title: 'Reset Stage 1: Reflective Foundations',
    description: 'Carefully curated talks, essays, and journals to honestly examine the year you lived without judgment.',
    category: 'Growth Circle',
    coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    resourceIds: ['res-watch-1', 'res-read-1'],
    createdBy: 'The Reset Facilitators',
    isOfficial: true,
    itemCount: 2,
  },
  {
    id: 'col-finance',
    title: 'Financial Architecture & 90-Day Runway',
    description: 'Practical guides and frameworks for building cash reserves, eliminating debt, and finding financial peace.',
    category: 'Financial Freedom',
    coverImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    resourceIds: ['res-listen-1'],
    createdBy: 'Financial Advisory Lead',
    isOfficial: true,
    itemCount: 1,
  },
  {
    id: 'col-leadership',
    title: 'Executive Presence & Sustainable Systems',
    description: 'Tools for founders, operators, and leads shaping organizational culture without sacrificing personal wholeness.',
    category: 'Leadership & Impact',
    coverImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    resourceIds: ['res-watch-2', 'res-listen-2'],
    createdBy: 'Leadership Circle Lead',
    isOfficial: true,
    itemCount: 2,
  },
  {
    id: 'col-health',
    title: 'Somatic Vitality & Rest Protocols',
    description: 'Evidence-backed habits to protect sleep architecture, restore circadian rhythm, and manage chronic cognitive load.',
    category: 'Well-Being & Health',
    coverImage: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
    resourceIds: ['res-read-2', 'res-explore-2'],
    createdBy: 'Well-Being Facilitator',
    isOfficial: true,
    itemCount: 2,
  },
];

const LOCAL_COMMONS_KEY = 'reset_commons_resources_v2';
const LOCAL_BOOKMARKS_PREFIX = 'reset_user_bookmarks_';
const LOCAL_COLLECTIONS_KEY = 'reset_commons_collections_v2';

export async function getCommonsResources(userId?: string): Promise<CommonsResourceItem[]> {
  let resources: CommonsResourceItem[] = [];

  try {
    const colRef = collection(db, 'commons_resources');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => resources.push(d.data() as CommonsResourceItem));
    }
  } catch (err) {
    console.warn('Firestore commons resources fallback:', err);
  }

  if (resources.length === 0) {
    const stored = localStorage.getItem(LOCAL_COMMONS_KEY);
    if (stored) {
      try {
        resources = JSON.parse(stored);
      } catch {
        resources = SEED_RESOURCES;
      }
    } else {
      resources = SEED_RESOURCES;
      localStorage.setItem(LOCAL_COMMONS_KEY, JSON.stringify(resources));
    }
  }

  if (userId) {
    const bookmarkedIds = getUserBookmarkedResourceIds(userId);
    return resources.map((r) => ({
      ...r,
      isBookmarked: bookmarkedIds.includes(r.id),
    }));
  }

  return resources;
}

export function getUserBookmarkedResourceIds(userId: string): string[] {
  try {
    const stored = localStorage.getItem(`${LOCAL_BOOKMARKS_PREFIX}${userId}`);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return ['res-read-1', 'res-explore-1']; // Gentle default bookmarks for instant utility
}

export async function toggleBookmarkResource(resourceId: string, userId: string): Promise<CommonsResourceItem[]> {
  const current = getUserBookmarkedResourceIds(userId);
  let updatedIds: string[];
  const isCurrentlyBookmarked = current.includes(resourceId);

  if (isCurrentlyBookmarked) {
    updatedIds = current.filter((id) => id !== resourceId);
  } else {
    updatedIds = [...current, resourceId];
  }

  localStorage.setItem(`${LOCAL_BOOKMARKS_PREFIX}${userId}`, JSON.stringify(updatedIds));

  const all = await getCommonsResources();
  const updatedResources = all.map((r) => {
    if (r.id === resourceId) {
      const countDiff = isCurrentlyBookmarked ? -1 : 1;
      return {
        ...r,
        savedCount: Math.max(0, (r.savedCount || 0) + countDiff),
        isBookmarked: !isCurrentlyBookmarked,
      };
    }
    return {
      ...r,
      isBookmarked: updatedIds.includes(r.id),
    };
  });

  localStorage.setItem(LOCAL_COMMONS_KEY, JSON.stringify(updatedResources));

  try {
    const docRef = doc(db, 'commons_resources', resourceId);
    const target = updatedResources.find((r) => r.id === resourceId);
    if (target) {
      await setDoc(docRef, target, { merge: true });
    }
  } catch (err) {
    console.warn('Firestore toggle bookmark sync:', err);
  }

  return updatedResources;
}

export async function shareResource(
  data: Omit<CommonsResourceItem, 'id' | 'createdAt' | 'savedCount' | 'isBookmarked'>
): Promise<CommonsResourceItem> {
  const newResource: CommonsResourceItem = {
    ...data,
    id: `res-${Date.now()}`,
    savedCount: 1,
    isBookmarked: true,
    createdAt: new Date().toISOString(),
  };

  const all = await getCommonsResources();
  const updated = [newResource, ...all];
  localStorage.setItem(LOCAL_COMMONS_KEY, JSON.stringify(updated));

  // Automatically bookmark for the submitter
  const currentBookmarks = getUserBookmarkedResourceIds(newResource.submittedByUserId);
  if (!currentBookmarks.includes(newResource.id)) {
    localStorage.setItem(
      `${LOCAL_BOOKMARKS_PREFIX}${newResource.submittedByUserId}`,
      JSON.stringify([...currentBookmarks, newResource.id])
    );
  }

  try {
    const docRef = doc(db, 'commons_resources', newResource.id);
    await setDoc(docRef, newResource);
  } catch (err) {
    console.warn('Firestore share resource sync:', err);
  }

  return newResource;
}

export async function getCommonsCollections(): Promise<CommonsCollection[]> {
  try {
    const stored = localStorage.getItem(LOCAL_COLLECTIONS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // fallback
  }
  localStorage.setItem(LOCAL_COLLECTIONS_KEY, JSON.stringify(SEED_COLLECTIONS));
  return SEED_COLLECTIONS;
}
