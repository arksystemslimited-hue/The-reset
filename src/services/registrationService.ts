import {
  auth,
  db,
  doc,
  collection,
  getDocs,
  setDoc,
  updateDoc,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { PaymentTransaction } from '../types/companion';

export const AUTHORIZED_ADMIN_EMAIL = 'thereset.startwiser@gmail.com';
export const AUTHORIZED_ADMIN_EMAILS = [
  'thereset.startwiser@gmail.com',
  'arksystemslimited@gmail.com',
] as const;

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  const clean = String(email || '').toLowerCase().trim();
  return Boolean(clean && AUTHORIZED_ADMIN_EMAILS.includes(clean as any));
}

export interface CanonicalRegistration {
  id: string;
  name: string;
  email: string;
  normalizedEmail: string;
  phone: string;
  interestArea: string;
  consentAccepted: boolean;
  consentTimestamp: string;
  registrationStatus: 'registered';
  communityAccessActive: boolean;
  status: 'community_participant' | 'pending_payment' | 'annual_member' | 'membership_expired';
  membershipStartDate: string | null;
  membershipExpiryDate: string | null;
  emailDispatched: boolean;
  createdAt: string;
  updatedAt: string;
  source: string;
}

export function sanitizeValidId(rawId: string, prefix = 'reg'): string {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  if (cleaned.length > 0) return cleaned;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

export function computeEffectiveMembershipStatus(record: {
  status?: string;
  membershipStatus?: string;
  membershipExpiryDate?: string | null;
}): CanonicalRegistration['status'] {
  const raw = (record.status || record.membershipStatus || 'community_participant').toLowerCase();
  if (raw === 'annual_member' && record.membershipExpiryDate) {
    const expiryMs = new Date(record.membershipExpiryDate).getTime();
    if (!Number.isNaN(expiryMs) && expiryMs < Date.now()) {
      return 'membership_expired';
    }
    return 'annual_member';
  }
  if (
    raw === 'annual_member' ||
    raw === 'pending_payment' ||
    raw === 'membership_expired' ||
    raw === 'community_participant'
  ) {
    return raw;
  }
  return 'community_participant';
}

export function buildCanonicalRegistration(input: Partial<CanonicalRegistration> & {
  email: string;
  name?: string;
}): CanonicalRegistration {
  const now = new Date().toISOString();
  const cleanEmail = String(input.email || '').trim().slice(0, 160);
  const normalizedEmail = cleanEmail.toLowerCase().slice(0, 160);
  const cleanName = String(input.name || cleanEmail.split('@')[0] || 'Community Participant')
    .trim()
    .slice(0, 120);
  const createdAt = String(input.createdAt || now).slice(0, 64);
  const updatedAt = String(input.updatedAt || createdAt || now).slice(0, 64);
  const status = computeEffectiveMembershipStatus(input);

  return {
    id: sanitizeValidId(input.id || '', 'reg'),
    name: cleanName || 'Community Participant',
    email: cleanEmail,
    normalizedEmail,
    phone: String(input.phone || '').trim().slice(0, 40),
    interestArea: String(input.interestArea || '').trim().slice(0, 160),
    consentAccepted: true,
    consentTimestamp: String(input.consentTimestamp || createdAt).slice(0, 64),
    registrationStatus: 'registered',
    communityAccessActive: input.communityAccessActive !== false,
    status,
    membershipStartDate: input.membershipStartDate ? String(input.membershipStartDate).slice(0, 64) : null,
    membershipExpiryDate: input.membershipExpiryDate ? String(input.membershipExpiryDate).slice(0, 64) : null,
    emailDispatched: Boolean(input.emailDispatched),
    createdAt,
    updatedAt,
    source: String(input.source || 'web_form').trim().slice(0, 40) || 'web_form',
  };
}

export function isVerifiedFirebaseAdmin(): boolean {
  const user = auth.currentUser;
  return Boolean(
    user &&
      user.emailVerified &&
      isAuthorizedAdminEmail(user.email)
  );
}

export async function saveRegistrationToFirestore(
  input: Partial<CanonicalRegistration> & { email: string; name?: string }
): Promise<CanonicalRegistration | null> {
  const payload = buildCanonicalRegistration(input);
  const path = `registrations/${payload.id}`;
  try {
    await setDoc(doc(db, 'registrations', payload.id), payload);
    return payload;
  } catch (err) {
    console.warn('Firestore registration create error:', err);
    return null;
  }
}

export async function savePendingTransactionToFirestore(tx: PaymentTransaction): Promise<boolean> {
  const txId = sanitizeValidId(tx.txId, 'tx');
  const payload = {
    txId,
    participantId: sanitizeValidId(tx.participantId || '', 'reg'),
    email: String(tx.email || '').trim().slice(0, 160),
    displayName: String(tx.displayName || '').trim().slice(0, 120),
    amount: Number(tx.amount) > 0 ? Number(tx.amount) : 1000,
    currency: String(tx.currency || 'KES').slice(0, 10),
    method: String(tx.method || 'mpesa_paybill').slice(0, 40),
    mpesaReference: String(tx.mpesaReference || '').trim().toUpperCase().slice(0, 40),
    status: 'pending_payment',
    type: tx.type === 'renewal' ? 'renewal' : 'upgrade',
    notes: String(tx.notes || '').trim().slice(0, 500),
    createdAt: String(tx.createdAt || new Date().toISOString()).slice(0, 64),
    verifiedAt: null,
    verifiedBy: null,
  };
  try {
    await setDoc(doc(db, 'payment_transactions', txId), payload);
    return true;
  } catch (err) {
    console.warn('Firestore transaction create error:', err);
    return false;
  }
}

export async function fetchAdminRegistrationsFromFirestore(): Promise<{
  registrations: CanonicalRegistration[];
  userUidByEmail: Record<string, string>;
}> {
  if (!isVerifiedFirebaseAdmin()) {
    return { registrations: [], userUidByEmail: {} };
  }

  const registrations: CanonicalRegistration[] = [];
  const userUidByEmail: Record<string, string> = {};

  try {
    const regSnap = await getDocs(collection(db, 'registrations'));
    regSnap.forEach((docSnap) => {
      const d = docSnap.data() as any;
      if (d && (d.email || d.normalizedEmail)) {
        registrations.push(
          buildCanonicalRegistration({
            ...d,
            id: docSnap.id,
          })
        );
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'registrations');
  }

  // Also include users who signed directly into MyReset (/companion)
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    usersSnap.forEach((docSnap) => {
      const u = docSnap.data() as any;
      const email = String(u?.email || '').trim();
      if (!email) return;
      const norm = email.toLowerCase();
      userUidByEmail[norm] = docSnap.id;
      registrations.push(
        buildCanonicalRegistration({
          id: sanitizeValidId(`usr_${docSnap.id}`, 'usr'),
          name: u.displayName || email.split('@')[0],
          email,
          normalizedEmail: norm,
          phone: u.whatsappPhone || u.phone || '',
          interestArea: u.interestArea || 'MyReset Workspace',
          status: u.membershipStatus || 'community_participant',
          communityAccessActive: u.communityAccessActive !== false,
          membershipStartDate: u.membershipStartDate || null,
          membershipExpiryDate: u.membershipExpiryDate || null,
          emailDispatched: true,
          createdAt: u.createdAt || u.updatedAt || new Date().toISOString(),
          updatedAt: u.updatedAt || u.createdAt || new Date().toISOString(),
          source: 'myreset_account',
        })
      );
    });
  } catch (error) {
    console.warn('Users directory fetch note:', error);
  }

  return { registrations, userUidByEmail };
}

export async function fetchAdminTransactionsFromFirestore(): Promise<PaymentTransaction[]> {
  if (!isVerifiedFirebaseAdmin()) {
    return [];
  }

  const list: PaymentTransaction[] = [];
  try {
    const txSnap = await getDocs(collection(db, 'payment_transactions'));
    txSnap.forEach((docSnap) => {
      const d = docSnap.data() as PaymentTransaction;
      if (d && d.txId) {
        list.push(d);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'payment_transactions');
  }

  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function backfillRegistrationsToFirestore(
  serverAndLocalRecords: CanonicalRegistration[],
  existingFirestoreEmails: Set<string>
): Promise<number> {
  if (!isVerifiedFirebaseAdmin()) return 0;
  let synced = 0;
  for (const rec of serverAndLocalRecords) {
    const norm = rec.normalizedEmail.toLowerCase().trim();
    if (!norm || existingFirestoreEmails.has(norm)) continue;
    const payload = buildCanonicalRegistration({
      ...rec,
      source: rec.source || 'admin_sync',
    });
    try {
      await setDoc(doc(db, 'registrations', payload.id), payload, { merge: true });
      existingFirestoreEmails.add(norm);
      synced += 1;
    } catch (err) {
      console.warn('Backfill registration warning:', err);
    }
  }
  return synced;
}

export async function syncPaymentDecisionToFirestore(params: {
  tx: PaymentTransaction;
  decision: 'approved' | 'rejected';
  actorEmail: string;
  participantRecord?: CanonicalRegistration | null;
  linkedUserUid?: string | null;
}): Promise<void> {
  if (!isVerifiedFirebaseAdmin()) return;

  const { tx, decision, actorEmail, participantRecord, linkedUserUid } = params;
  const nowIso = new Date().toISOString();
  const txId = sanitizeValidId(tx.txId, 'tx');

  // 1. Update payment_transactions/{txId}
  try {
    const txRef = doc(db, 'payment_transactions', txId);
    await setDoc(
      txRef,
      {
        txId,
        participantId: sanitizeValidId(tx.participantId || participantRecord?.id || '', 'reg'),
        email: String(tx.email || '').trim().slice(0, 160),
        displayName: String(tx.displayName || participantRecord?.name || '').trim().slice(0, 120),
        amount: Number(tx.amount) || 1000,
        currency: tx.currency || 'KES',
        method: tx.method || 'mpesa_paybill',
        mpesaReference: String(tx.mpesaReference || '').slice(0, 40),
        status: decision === 'approved' ? 'verified' : 'rejected',
        type: tx.type === 'renewal' ? 'renewal' : 'upgrade',
        notes: String(tx.notes || '').slice(0, 500),
        createdAt: String(tx.createdAt || nowIso).slice(0, 64),
        verifiedAt: tx.verifiedAt || nowIso,
        verifiedBy: actorEmail.slice(0, 160),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payment_transactions/${txId}`);
  }

  // 2. Update registration record if available (and not synthetic usr_ ID unless stored there)
  if (participantRecord && !participantRecord.id.startsWith('usr_')) {
    const updatedReg = buildCanonicalRegistration({
      ...participantRecord,
      status:
        decision === 'approved'
          ? 'annual_member'
          : participantRecord.membershipExpiryDate
          ? 'membership_expired'
          : 'community_participant',
      updatedAt: nowIso,
    });
    try {
      await setDoc(doc(db, 'registrations', updatedReg.id), updatedReg, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `registrations/${updatedReg.id}`);
    }
  }

  // 3. Update matching MyReset /users/{uid} profile if linked
  if (linkedUserUid) {
    try {
      const userRef = doc(db, 'users', linkedUserUid);
      if (decision === 'approved') {
        await updateDoc(userRef, {
          membershipStatus: 'annual_member',
          communityAccessActive: true,
          membershipStartDate: participantRecord?.membershipStartDate || nowIso,
          membershipExpiryDate:
            participantRecord?.membershipExpiryDate ||
            new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          enrolmentStatus: 'ANNUAL_MEMBER',
          entitlements: {
            thirtyDayResetRemaining: 1,
            myResetTier: 'annual_member',
            specialistDiscountEligible: true,
          },
          updatedAt: nowIso,
        });
      } else {
        await updateDoc(userRef, {
          membershipStatus: 'community_participant',
          communityAccessActive: true,
          updatedAt: nowIso,
        });
      }
    } catch (err) {
      console.warn('Firestore user profile sync note:', err);
    }
  }
}

const STATUS_RANK: Record<string, number> = {
  annual_member: 4,
  pending_payment: 3,
  membership_expired: 2,
  community_participant: 1,
};

export function mergeAndDeduplicateRegistrations(
  ...sources: Array<Array<Partial<CanonicalRegistration> & { timestamp?: string }>>
): CanonicalRegistration[] {
  const byEmail = new Map<string, CanonicalRegistration>();

  for (const list of sources) {
    if (!Array.isArray(list)) continue;
    for (const raw of list) {
      const email = String(raw.email || '').trim();
      const norm = String(raw.normalizedEmail || email || '').trim().toLowerCase();
      if (!norm || !norm.includes('@')) continue;

      const candidate = buildCanonicalRegistration({
        ...raw,
        email,
        normalizedEmail: norm,
        createdAt: raw.createdAt || raw.timestamp || new Date().toISOString(),
        updatedAt: raw.updatedAt || raw.createdAt || raw.timestamp || new Date().toISOString(),
      });

      const existing = byEmail.get(norm);
      if (!existing) {
        byEmail.set(norm, candidate);
        continue;
      }

      const existingRank = STATUS_RANK[existing.status] || 0;
      const candidateRank = STATUS_RANK[candidate.status] || 0;
      const keepStatus = candidateRank >= existingRank ? candidate.status : existing.status;

      // Prefer non-usr registration ID when available
      const preferredId =
        existing.id.startsWith('usr_') && !candidate.id.startsWith('usr_')
          ? candidate.id
          : existing.id;

      const earliestCreated =
        new Date(existing.createdAt).getTime() <= new Date(candidate.createdAt).getTime()
          ? existing.createdAt
          : candidate.createdAt;
      const latestUpdated =
        new Date(existing.updatedAt).getTime() >= new Date(candidate.updatedAt).getTime()
          ? existing.updatedAt
          : candidate.updatedAt;

      byEmail.set(norm, {
        ...existing,
        id: preferredId,
        name:
          candidate.name && candidate.name !== norm.split('@')[0]
            ? candidate.name
            : existing.name,
        phone: candidate.phone || existing.phone,
        interestArea:
          candidate.interestArea && candidate.interestArea !== 'MyReset Workspace'
            ? candidate.interestArea
            : existing.interestArea || candidate.interestArea,
        status: keepStatus,
        communityAccessActive: existing.communityAccessActive || candidate.communityAccessActive,
        membershipStartDate: candidate.membershipStartDate || existing.membershipStartDate,
        membershipExpiryDate: candidate.membershipExpiryDate || existing.membershipExpiryDate,
        emailDispatched: existing.emailDispatched || candidate.emailDispatched,
        createdAt: earliestCreated,
        updatedAt: latestUpdated,
        source:
          existing.source === 'myreset_account' && candidate.source !== 'myreset_account'
            ? candidate.source
            : existing.source,
      });
    }
  }

  return Array.from(byEmail.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function mergeTransactions(...sources: PaymentTransaction[][]): PaymentTransaction[] {
  const byId = new Map<string, PaymentTransaction>();
  const txRank: Record<string, number> = { verified: 3, rejected: 2, pending_payment: 1 };

  for (const list of sources) {
    if (!Array.isArray(list)) continue;
    for (const tx of list) {
      if (!tx || !tx.txId) continue;
      const existing = byId.get(tx.txId);
      if (!existing || (txRank[tx.status] || 0) >= (txRank[existing.status] || 0)) {
        byId.set(tx.txId, tx);
      }
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
