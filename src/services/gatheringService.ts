import { db, doc, collection, getDocs, setDoc } from './firebase';
import { GatheringItem, GatheringRSVP } from '../types/companion';

const SEED_GATHERINGS: GatheringItem[] = [
  {
    id: 'gath-monthly-align-1',
    title: 'The Reset Monthly Alignment Circle',
    shortSummary: 'Celebrate breakthroughs across REFLECT & REBUILD, reset stalled goals, and partner up for 90-day momentum.',
    type: 'virtual',
    date: '2026-11-08',
    time: '18:00 - 19:30',
    timezone: 'WAT (UTC+1)',
    location: 'Interactive Cohort Room (Google Meet)',
    virtualLink: 'https://meet.google.com/thereset-monthly-circle',
    coverImage: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
    description: 'Cohort-wide gathering to celebrate breakthroughs across REFLECT and REBUILD stages, reset stalled micro-commitments with peer partners, and align on upcoming 90-day targets. Includes breakout pairs for deep accountability and open facilitator Q&A.',
    hostName: 'Dr. Kweku & Reset Facilitators',
    hostRole: 'Programme Lead & Executive Facilitator',
    category: 'General Cohort',
    maxCapacity: 150,
    attendeeCount: 78,
    status: 'published',
    tags: ['Virtual', 'All Cohort', 'Live Workshop', 'Reflect & Realign'],
    createdAt: '2026-10-15T00:00:00Z',
  },
  {
    id: 'gath-builders-walk-2',
    title: 'Builders Morning Walk & Peer Mastermind',
    shortSummary: 'A screen-free 4km morning walk followed by guided peer strategy discussions on venture architecture.',
    type: 'in_person',
    date: '2026-11-15',
    time: '08:00 - 10:30',
    timezone: 'WAT (UTC+1)',
    location: 'Waterfront Promenade & Cafe, Victoria Island, Lagos (Accra parallel hub in Cantonments)',
    coverImage: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1200&q=80',
    description: 'A screen-free morning 4km walk designed to clear cognitive fatigue, followed by facilitated peer discussions on venture architecture, cash reserves, and resilient teams over clean breakfast.',
    hostName: 'Amara Okonkwo',
    hostRole: 'Builders Circle Convener',
    category: 'Builders & Entrepreneurs',
    maxCapacity: 25,
    attendeeCount: 22,
    status: 'published',
    tags: ['In-Person', 'Somatic Walk', 'Founders', 'Resilience'],
    createdAt: '2026-10-16T00:00:00Z',
  },
  {
    id: 'gath-fin-masterclass-3',
    title: 'Financial Architecture & Margin Masterclass',
    shortSummary: 'Practical audit of your personal income buffer, debt reduction acceleration, and cash runway sizing.',
    type: 'virtual',
    date: '2026-11-20',
    time: '19:00 - 20:30',
    timezone: 'WAT (UTC+1)',
    location: 'Live Interactive Masterclass (Zoom & Audio Archive)',
    virtualLink: 'https://zoom.us/j/thereset-financial-margin',
    coverImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
    description: 'An actionable, shame-free audit of your personal income buffer. We unpack emergency runway calculations, seasonal income balancing, and debt reduction acceleration with customizable spreadsheet templates.',
    hostName: 'Tunde Balogun, CFP',
    hostRole: 'Financial Well-Being Advisor',
    category: 'Financial Freedom',
    maxCapacity: 100,
    attendeeCount: 64,
    status: 'published',
    tags: ['Virtual', 'Masterclass', 'Cash Runway', 'Financial Peace'],
    createdAt: '2026-10-18T00:00:00Z',
  },
  {
    id: 'gath-wholeness-retreat-4',
    title: 'Life Beyond Work: Evening of Stillness & Tea',
    shortSummary: 'Gentle somatic breathwork, journaled reflection on what needs to be released, and unhurried conversation.',
    type: 'in_person',
    date: '2026-11-28',
    time: '17:00 - 19:30',
    timezone: 'WAT (UTC+1)',
    location: 'The Botanical Courtyard, Ikoyi, Lagos',
    coverImage: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    description: 'Gentle somatic breathwork, journaled reflection on what needs to be released before the new quarter, and slow unhurried conversation without talk of job titles or performance pressure.',
    hostName: 'Yaa Asantewaa & Circle Hosts',
    hostRole: 'Somatic Practitioner & Guide',
    category: 'Life Beyond Work',
    maxCapacity: 30,
    attendeeCount: 30, // At capacity to demonstrate waitlist flow
    status: 'published',
    tags: ['In-Person', 'Rest', 'Journaling', 'Wholeness'],
    createdAt: '2026-10-20T00:00:00Z',
  },
];

const LOCAL_GATHERINGS_KEY = 'reset_gatherings_data_v3';
const LOCAL_RSVPS_PREFIX = 'reset_user_rsvps_';

export async function getGatherings(userId?: string): Promise<GatheringItem[]> {
  let gatherings: GatheringItem[] = [];

  try {
    const colRef = collection(db, 'gatherings');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => gatherings.push(d.data() as GatheringItem));
    }
  } catch (err) {
    console.warn('Firestore gatherings read fallback:', err);
  }

  if (gatherings.length === 0) {
    const stored = localStorage.getItem(LOCAL_GATHERINGS_KEY);
    if (stored) {
      try {
        gatherings = JSON.parse(stored);
      } catch {
        gatherings = SEED_GATHERINGS;
      }
    } else {
      gatherings = SEED_GATHERINGS;
      localStorage.setItem(LOCAL_GATHERINGS_KEY, JSON.stringify(gatherings));
    }
  }

  if (userId) {
    const userRsvps = getUserRsvps(userId);
    return gatherings.map((g) => {
      const userRsvp = userRsvps.find((r) => r.gatheringId === g.id && r.status !== 'cancelled');
      return {
        ...g,
        isUserRsvpd: userRsvp?.status === 'confirmed',
        isWaitlisted: userRsvp?.status === 'waitlist',
      };
    });
  }

  return gatherings;
}

export function getUserRsvps(userId: string): GatheringRSVP[] {
  try {
    const stored = localStorage.getItem(`${LOCAL_RSVPS_PREFIX}${userId}`);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return [];
}

export async function rsvpGathering(
  gatheringId: string,
  userId: string,
  userName: string,
  userEmail: string
): Promise<{ status: 'confirmed' | 'waitlist'; gathering: GatheringItem }> {
  const gatherings = await getGatherings();
  const gathering = gatherings.find((g) => g.id === gatheringId);
  if (!gathering) {
    throw new Error('Gathering not found');
  }

  const isFull = gathering.maxCapacity ? gathering.attendeeCount >= gathering.maxCapacity : false;
  const status: 'confirmed' | 'waitlist' = isFull ? 'waitlist' : 'confirmed';

  const userRsvps = getUserRsvps(userId);
  const existingIdx = userRsvps.findIndex((r) => r.gatheringId === gatheringId);

  const newRsvp: GatheringRSVP = {
    id: `rsvp-${Date.now()}`,
    gatheringId,
    userId,
    userName,
    userEmail,
    status,
    rsvpAt: new Date().toISOString(),
  };

  let updatedRsvps: GatheringRSVP[];
  if (existingIdx >= 0) {
    updatedRsvps = [...userRsvps];
    updatedRsvps[existingIdx] = newRsvp;
  } else {
    updatedRsvps = [newRsvp, ...userRsvps];
  }

  localStorage.setItem(`${LOCAL_RSVPS_PREFIX}${userId}`, JSON.stringify(updatedRsvps));

  const updatedGatherings = gatherings.map((g) => {
    if (g.id === gatheringId) {
      return {
        ...g,
        attendeeCount: status === 'confirmed' ? g.attendeeCount + 1 : g.attendeeCount,
        isUserRsvpd: status === 'confirmed',
        isWaitlisted: status === 'waitlist',
      };
    }
    return g;
  });

  localStorage.setItem(LOCAL_GATHERINGS_KEY, JSON.stringify(updatedGatherings));

  try {
    const docRef = doc(db, 'gatherings', gatheringId);
    const updated = updatedGatherings.find((g) => g.id === gatheringId);
    if (updated) {
      await setDoc(docRef, updated, { merge: true });
    }
  } catch (err) {
    console.warn('Firestore rsvp sync:', err);
  }

  const finalGathering = updatedGatherings.find((g) => g.id === gatheringId)!;
  return { status, gathering: finalGathering };
}

export async function cancelRsvp(gatheringId: string, userId: string): Promise<GatheringItem> {
  const gatherings = await getGatherings();
  const gathering = gatherings.find((g) => g.id === gatheringId);
  if (!gathering) {
    throw new Error('Gathering not found');
  }

  const userRsvps = getUserRsvps(userId);
  const target = userRsvps.find((r) => r.gatheringId === gatheringId);
  const wasConfirmed = target?.status === 'confirmed';

  const updatedRsvps = userRsvps.filter((r) => r.gatheringId !== gatheringId);
  localStorage.setItem(`${LOCAL_RSVPS_PREFIX}${userId}`, JSON.stringify(updatedRsvps));

  const updatedGatherings = gatherings.map((g) => {
    if (g.id === gatheringId) {
      return {
        ...g,
        attendeeCount: wasConfirmed ? Math.max(0, g.attendeeCount - 1) : g.attendeeCount,
        isUserRsvpd: false,
        isWaitlisted: false,
      };
    }
    return g;
  });

  localStorage.setItem(LOCAL_GATHERINGS_KEY, JSON.stringify(updatedGatherings));
  return updatedGatherings.find((g) => g.id === gatheringId)!;
}

export async function createGathering(
  data: Omit<GatheringItem, 'id' | 'createdAt' | 'attendeeCount'>
): Promise<GatheringItem> {
  const newGathering: GatheringItem = {
    ...data,
    id: `gath-${Date.now()}`,
    coverImage: data.coverImage || 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
    shortSummary: data.shortSummary || data.description.slice(0, 100) + '...',
    attendeeCount: 1, // creator counts as 1
    createdAt: new Date().toISOString(),
  };

  const gatherings = await getGatherings();
  const updated = [newGathering, ...gatherings];
  localStorage.setItem(LOCAL_GATHERINGS_KEY, JSON.stringify(updated));

  try {
    const docRef = doc(db, 'gatherings', newGathering.id);
    await setDoc(docRef, newGathering);
  } catch (err) {
    console.warn('Firestore gathering create sync:', err);
  }

  return newGathering;
}

export function downloadIcsCalendar(gathering: GatheringItem): void {
  const cleanDate = gathering.date.replace(/-/g, '');
  const startTime = gathering.time.split('-')[0]?.trim().replace(':', '') || '1800';
  const endTime = gathering.time.split('-')[1]?.trim().replace(':', '') || '1930';

  const dtStart = `${cleanDate}T${startTime.padEnd(4, '0')}00Z`;
  const dtEnd = `${cleanDate}T${endTime.padEnd(4, '0')}00Z`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Reset//Gatherings Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:gathering-${gathering.id}@thereset.co`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${gathering.title} - The Reset`,
    `DESCRIPTION:${(gathering.shortSummary || gathering.description).replace(/\n/g, '\\n')}`,
    `LOCATION:${gathering.location}`,
    gathering.virtualLink ? `URL:${gathering.virtualLink}` : '',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${gathering.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
