import {
  auth,
  db,
  doc,
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { ArticleItem, ArticleSubmission, AdminAuditLogEntry, SubmissionStatus } from '../types/companion';
import { INSIGHTS_ARTICLES, InsightArticle } from '../data/insightsData';
import { isAuthorizedAdminEmail } from './registrationService';

const LOCAL_ARTICLES_KEY = 'the_reset_editorial_articles_v1';
const LOCAL_SUBMISSIONS_KEY = 'the_reset_member_submissions_v1';
const LOCAL_AUDIT_LOGS_KEY = 'the_reset_admin_audit_logs_v1';
const AUTHORIZED_ADMIN_EMAIL = 'thereset.startwiser@gmail.com';

export interface ArticleSaveOutcome {
  article: ArticleItem;
  firestoreSynced: boolean;
  serverSynced: boolean;
  syncWarning?: string;
}

export function sanitizeArticleSlug(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function isSignedInVerifiedAdmin(): boolean {
  const u = auth.currentUser;
  return Boolean(
    u &&
      u.emailVerified &&
      isAuthorizedAdminEmail(u.email)
  );
}

// Transform seed InsightArticle into ArticleItem
function transformSeedToArticleItem(item: InsightArticle): ArticleItem {
  return {
    id: `art-${item.slug}`,
    slug: item.slug,
    title: item.title,
    metaTitle: item.metaTitle,
    metaDescription: item.metaDescription,
    summary: item.summary,
    category: item.category,
    readingTimeMinutes: item.readingTimeMinutes,
    publishedDate: item.publishedDate,
    updatedDate: item.updatedDate,
    author: item.author,
    keywords: item.keywords,
    keyTakeaways: item.keyTakeaways,
    contentSections: item.contentSections,
    status: 'published',
    relatedSlugs: item.relatedSlugs,
    createdAt: item.publishedDate + 'T00:00:00Z',
    updatedAt: item.updatedDate + 'T00:00:00Z',
  };
}

export function getInitialSeedArticles(): ArticleItem[] {
  return INSIGHTS_ARTICLES.map(transformSeedToArticleItem);
}

export function getLocalCachedArticles(): ArticleItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_ARTICLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function syncSingleArticleToServerApi(article: ArticleItem): Promise<boolean> {
  try {
    const res = await fetch('/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ article }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Automatically rescues/backfills any custom articles saved only in admin's browser localStorage
 * up to the server (/api/articles) and (when Google Admin is connected) into Cloud Firestore.
 */
export async function syncLocalArticlesToCloud(
  options?: { pushToFirestore?: boolean }
): Promise<{ serverCount: number; firestoreCount: number }> {
  const seedSlugs = new Set(INSIGHTS_ARTICLES.map((a) => a.slug));
  const localArticles = getLocalCachedArticles();
  const customOrUpdatedLocal = localArticles.filter((a) => {
    if (!a?.slug || !a?.title) return false;
    // Sync non-seed articles OR modified seed articles
    return !seedSlugs.has(a.slug) || a.status !== 'published';
  });

  let serverCount = 0;
  let firestoreCount = 0;

  let serverSlugs = new Set<string>();
  try {
    const res = await fetch('/api/articles?all=1');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.articles)) {
        serverSlugs = new Set(data.articles.map((a: any) => a?.slug).filter(Boolean));
      }
    }
  } catch {
    // ignore
  }

  let firestoreSlugs = new Set<string>();
  try {
    const snap = await getDocs(collection(db, 'articles'));
    snap.forEach((d) => {
      const item = d.data() as ArticleItem;
      if (item?.slug) firestoreSlugs.add(item.slug);
    });
  } catch {
    // ignore
  }

  const canWriteFirestore = Boolean(options?.pushToFirestore && isSignedInVerifiedAdmin());

  for (const item of customOrUpdatedLocal) {
    const normalizedSlug = sanitizeArticleSlug(item.slug || item.title);
    const normalizedItem: ArticleItem = {
      ...item,
      slug: normalizedSlug,
      id: item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : `art-${normalizedSlug}`,
    };

    if (!serverSlugs.has(normalizedItem.slug)) {
      const ok = await syncSingleArticleToServerApi(normalizedItem);
      if (ok) serverCount += 1;
    }

    if (canWriteFirestore && !firestoreSlugs.has(normalizedItem.slug)) {
      try {
        await setDoc(doc(db, 'articles', normalizedItem.id), normalizedItem, { merge: true });
        firestoreCount += 1;
      } catch (err) {
        console.warn('Backfill article to Firestore warning:', err);
      }
    }
  }

  // Also backfill server-only articles into Firestore if Google Admin is signed in
  if (canWriteFirestore) {
    try {
      const res = await fetch('/api/articles?all=1');
      if (res.ok) {
        const data = await res.json();
        const serverList: ArticleItem[] = Array.isArray(data?.articles) ? data.articles : [];
        for (const item of serverList) {
          if (item?.slug && !firestoreSlugs.has(item.slug)) {
            const docId = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : `art-${sanitizeArticleSlug(item.slug)}`;
            await setDoc(doc(db, 'articles', docId), { ...item, id: docId }, { merge: true });
            firestoreCount += 1;
          }
        }
      }
    } catch {
      // ignore
    }
  }

  return { serverCount, firestoreCount };
}

// -------------------------------------------------------------
// Articles Management (CMS)
// -------------------------------------------------------------

export async function getAllArticles(includeDraftsForAdmin = false): Promise<ArticleItem[]> {
  const bySlug = new Map<string, ArticleItem>();

  // 1. Curated editorial seed library
  for (const seed of getInitialSeedArticles()) {
    bySlug.set(seed.slug, seed);
  }

  // 2. Local browser cache
  for (const item of getLocalCachedArticles()) {
    if (item?.slug) {
      const cleanSlug = sanitizeArticleSlug(item.slug);
      bySlug.set(cleanSlug, { ...item, slug: cleanSlug });
    }
  }

  // 3. Server API (/api/articles)
  try {
    const res = await fetch(includeDraftsForAdmin ? '/api/articles?all=1' : '/api/articles');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.articles)) {
        for (const item of data.articles) {
          if (item?.slug) {
            const cleanSlug = sanitizeArticleSlug(item.slug);
            bySlug.set(cleanSlug, { ...item, slug: cleanSlug });
          }
        }
      }
    }
  } catch {
    // non-blocking
  }

  // 4. Authoritative Cloud Firestore `articles` collection
  try {
    const colRef = collection(db, 'articles');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => {
        const item = d.data() as ArticleItem;
        if (item?.slug) {
          const cleanSlug = sanitizeArticleSlug(item.slug);
          bySlug.set(cleanSlug, { ...item, slug: cleanSlug });
        }
      });
    }
  } catch (err) {
    console.warn('Firestore articles fetch warning:', err);
  }

  const merged = Array.from(bySlug.values());
  if (typeof window !== 'undefined' && merged.length > 0) {
    try {
      localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(merged));
    } catch {
      // ignore storage quota
    }
  }

  return merged.sort(
    (a, b) =>
      new Date(b.updatedAt || b.publishedDate || 0).getTime() -
      new Date(a.updatedAt || a.publishedDate || 0).getTime()
  );
}

export async function getPublishedArticles(): Promise<ArticleItem[]> {
  const all = await getAllArticles(false);
  return all.filter((a) => !a.status || a.status === 'published');
}

export async function getArticleBySlug(slug: string): Promise<ArticleItem | null> {
  const cleanSlug = sanitizeArticleSlug(decodeURIComponent(String(slug || '')));
  if (!cleanSlug) return null;

  // Quick check in curated seed first
  const seed = INSIGHTS_ARTICLES.find((a) => a.slug === cleanSlug);
  if (seed) return transformSeedToArticleItem(seed);

  // Try direct server endpoint first for fast shared-link resolution
  try {
    const res = await fetch(`/api/articles?slug=${encodeURIComponent(cleanSlug)}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.article?.slug) return data.article as ArticleItem;
    }
  } catch {
    // fallback to full fetch
  }

  const all = await getAllArticles(false);
  const match = all.find((a) => a.slug === cleanSlug && (!a.status || a.status === 'published'));
  return match || null;
}

export async function saveArticleWithStatus(
  articleData: Partial<ArticleItem> & { title: string },
  actorEmail: string
): Promise<ArticleSaveOutcome> {
  const now = new Date().toISOString();
  const dateOnly = now.split('T')[0];

  const slug = sanitizeArticleSlug(articleData.slug || articleData.title) || `article-${Date.now()}`;

  const existingAll = await getAllArticles(true);
  const existing = existingAll.find((a) => a.id === articleData.id || a.slug === slug);

  const safeId =
    articleData.id && /^[a-zA-Z0-9_-]+$/.test(articleData.id)
      ? articleData.id
      : existing?.id && /^[a-zA-Z0-9_-]+$/.test(existing.id)
      ? existing.id
      : `art-${slug}`.slice(0, 120);

  const cleanAuthorName = articleData.author?.name?.trim() || 'The Reset Editorial Team';
  const cleanAuthorRole = articleData.author?.role?.trim() || 'Curators of Reflective Living & Well-Being';

  const savedItem: ArticleItem = {
    id: safeId,
    slug,
    title: articleData.title.trim(),
    metaTitle: articleData.metaTitle || `${articleData.title.trim()} | The Reset`,
    metaDescription: articleData.metaDescription || articleData.summary || 'A guide by The Reset.',
    summary: articleData.summary || '',
    category: (articleData.category as any) || 'Reflection',
    readingTimeMinutes:
      articleData.readingTimeMinutes ||
      Math.max(3, Math.round((articleData.markdownContent?.length || 500) / 750)),
    publishedDate: existing?.publishedDate || dateOnly,
    updatedDate: dateOnly,
    author: {
      ...(articleData.author || {}),
      name: cleanAuthorName,
      role: cleanAuthorRole,
    },
    keywords: articleData.keywords || [articleData.category || 'personal growth', 'the reset'],
    keyTakeaways: Array.isArray(articleData.keyTakeaways) ? articleData.keyTakeaways : [],
    contentSections:
      Array.isArray(articleData.contentSections) && articleData.contentSections.length > 0
        ? articleData.contentSections
        : [
            {
              heading: articleData.title.trim(),
              paragraphs: (articleData.markdownContent || articleData.summary || '')
                .split('\n\n')
                .filter(Boolean),
            },
          ],
    markdownContent: articleData.markdownContent,
    status: articleData.status || 'published',
    relatedSlugs: articleData.relatedSlugs || [],
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const updatedAll = existingAll.some((a) => a.id === savedItem.id || a.slug === savedItem.slug)
    ? existingAll.map((a) => (a.id === savedItem.id || a.slug === savedItem.slug ? savedItem : a))
    : [savedItem, ...existingAll];

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(updatedAll));
    } catch {
      // ignore
    }
  }

  let firestoreSynced = false;
  let syncWarning: string | undefined;

  if (isSignedInVerifiedAdmin()) {
    try {
      const docRef = doc(db, 'articles', savedItem.id);
      await setDoc(docRef, savedItem, { merge: true });
      firestoreSynced = true;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `articles/${savedItem.id}`);
      } catch {
        // Logged structured FirestoreErrorInfo cleanly
      }
      syncWarning =
        'Firestore write was rejected. Ensure you are signed in with the authorized Google Admin account (thereset.startwiser@gmail.com).';
    }
  } else {
    syncWarning =
      'Saved in Passcode-only mode: not yet written to Cloud Firestore. Click "Connect Google Sync" in Admin Portal so all users across every device and deployment can access this article.';
  }

  const serverSynced = await syncSingleArticleToServerApi(savedItem);

  await recordAuditLog(
    savedItem.status === 'published' ? 'publish_article' : 'save_article_draft',
    savedItem.id,
    `Article "${savedItem.title}" saved (status: ${savedItem.status}, firestore: ${firestoreSynced}, server: ${serverSynced})`,
    actorEmail
  );

  return {
    article: savedItem,
    firestoreSynced,
    serverSynced,
    syncWarning,
  };
}

export async function saveArticle(
  articleData: Partial<ArticleItem> & { title: string },
  actorEmail: string
): Promise<ArticleItem> {
  const outcome = await saveArticleWithStatus(articleData, actorEmail);
  return outcome.article;
}

export async function deleteArticle(articleId: string, actorEmail: string): Promise<boolean> {
  const existingAll = await getAllArticles(true);
  const target = existingAll.find((a) => a.id === articleId || a.slug === articleId);
  const updatedAll = existingAll.filter((a) => a.id !== articleId && a.slug !== articleId);

  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(updatedAll));
  }

  try {
    if (target) {
      await deleteDoc(doc(db, 'articles', target.id));
    }
  } catch (err) {
    console.warn('Firestore delete article sync:', err);
  }

  try {
    await fetch(
      `/api/articles?id=${encodeURIComponent(target?.id || articleId)}&slug=${encodeURIComponent(
        target?.slug || articleId
      )}`,
      { method: 'DELETE' }
    );
  } catch {
    // Non-blocking
  }

  await recordAuditLog(
    'delete_article',
    articleId,
    `Deleted article: ${target?.title || articleId}`,
    actorEmail
  );

  return true;
}

// -------------------------------------------------------------
// Member Article Submissions
// -------------------------------------------------------------

export async function getMemberSubmissions(userId?: string): Promise<ArticleSubmission[]> {
  let list: ArticleSubmission[] = [];

  try {
    const colRef = collection(db, 'article_submissions');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => list.push(d.data() as ArticleSubmission));
    }
  } catch (err) {
    console.warn('Firestore submissions fetch warning:', err);
  }

  if (list.length === 0 && typeof window !== 'undefined') {
    const local = localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    if (local) {
      try {
        list = JSON.parse(local);
      } catch {
        list = [];
      }
    }
  }

  if (userId) {
    return list.filter((s) => s.userId === userId);
  }
  return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function createMemberSubmission(
  data: Omit<ArticleSubmission, 'id' | 'createdAt' | 'updatedAt' | 'status'> & { status?: SubmissionStatus }
): Promise<ArticleSubmission> {
  const now = new Date().toISOString();
  const newSubmission: ArticleSubmission = {
    ...data,
    id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    status: data.status || 'pending_review',
    reviewerNotes: null,
    reviewedBy: null,
    reviewedAt: null,
    publishedArticleSlug: null,
    createdAt: now,
    updatedAt: now,
  };

  const existing = await getMemberSubmissions();
  const updated = [newSubmission, ...existing];
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(updated));
  }

  try {
    const docRef = doc(db, 'article_submissions', newSubmission.id);
    await setDoc(docRef, newSubmission);
  } catch (err) {
    console.warn('Firestore create submission sync:', err);
  }

  return newSubmission;
}

export async function updateMemberSubmission(
  id: string,
  updates: Partial<ArticleSubmission>
): Promise<ArticleSubmission | null> {
  const existing = await getMemberSubmissions();
  const target = existing.find((s) => s.id === id);
  if (!target) return null;

  const updated: ArticleSubmission = {
    ...target,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  const allUpdated = existing.map((s) => (s.id === id ? updated : s));
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(allUpdated));
  }

  try {
    const docRef = doc(db, 'article_submissions', id);
    await setDoc(docRef, updated, { merge: true });
  } catch (err) {
    console.warn('Firestore update submission sync:', err);
  }

  return updated;
}

export async function reviewSubmission(
  submissionId: string,
  decision: 'approved' | 'changes_requested' | 'rejected',
  reviewerNotes: string,
  actorEmail: string
): Promise<ArticleSubmission | null> {
  const existing = await getMemberSubmissions();
  const target = existing.find((s) => s.id === submissionId);
  if (!target) return null;

  const now = new Date().toISOString();
  let publishedSlug: string | null = null;

  if (decision === 'approved') {
    const published = await saveArticle(
      {
        title: target.title,
        summary: target.summary,
        category: (target.category as any) || 'Reflection',
        markdownContent: target.content,
        keyTakeaways: target.keyTakeaways || [],
        author: {
          name: target.authorName,
          role: 'Community Member & Contributor',
          uid: target.userId,
        },
        status: 'published',
      },
      actorEmail
    );
    publishedSlug = published.slug;
  }

  const updatedSubmission: ArticleSubmission = {
    ...target,
    status: decision,
    reviewerNotes:
      reviewerNotes.trim() ||
      (decision === 'approved' ? 'Approved and published to The Reset Insights.' : null),
    reviewedBy: actorEmail,
    reviewedAt: now,
    publishedArticleSlug: publishedSlug || target.publishedArticleSlug,
    updatedAt: now,
  };

  const allUpdated = existing.map((s) => (s.id === submissionId ? updatedSubmission : s));
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(allUpdated));
  }

  try {
    const docRef = doc(db, 'article_submissions', submissionId);
    await setDoc(docRef, updatedSubmission, { merge: true });
  } catch (err) {
    console.warn('Firestore review submission sync:', err);
  }

  await recordAuditLog(
    `review_submission_${decision}`,
    submissionId,
    `Submission "${target.title}" reviewed: ${decision}. Notes: ${reviewerNotes || 'None'}`,
    actorEmail
  );

  return updatedSubmission;
}

// -------------------------------------------------------------
// Audit Logging
// -------------------------------------------------------------

export async function getAuditLogs(): Promise<AdminAuditLogEntry[]> {
  let logs: AdminAuditLogEntry[] = [];
  try {
    const colRef = collection(db, 'admin_audit_logs');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => logs.push(d.data() as AdminAuditLogEntry));
    }
  } catch {
    // Non-blocking if not signed into Google Admin yet
  }

  try {
    const res = await fetch('/api/admin/audit-logs');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.logs)) {
        const existingIds = new Set(logs.map((l) => l.id));
        for (const item of data.logs) {
          if (item?.id && !existingIds.has(item.id)) {
            logs.push(item);
            existingIds.add(item.id);
          }
        }
      }
    }
  } catch {
    // offline fallback
  }

  if (logs.length === 0 && typeof window !== 'undefined') {
    const local = localStorage.getItem(LOCAL_AUDIT_LOGS_KEY);
    if (local) {
      try {
        logs = JSON.parse(local);
      } catch {
        logs = [];
      }
    }
  }

  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function recordAuditLog(
  action: string,
  targetId: string,
  details: string,
  actorEmail?: string
): Promise<AdminAuditLogEntry> {
  const entry: AdminAuditLogEntry = {
    id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    action,
    actorEmail: actorEmail || AUTHORIZED_ADMIN_EMAIL,
    targetId,
    details,
    timestamp: new Date().toISOString(),
  };

  try {
    const local = localStorage.getItem(LOCAL_AUDIT_LOGS_KEY);
    const existing = local ? JSON.parse(local) : [];
    const updated = [entry, ...existing].slice(0, 300);
    localStorage.setItem(LOCAL_AUDIT_LOGS_KEY, JSON.stringify(updated));
  } catch {}

  try {
    await setDoc(doc(db, 'admin_audit_logs', entry.id), entry);
  } catch {
    // Non-blocking when passcode-only session
  }

  try {
    await fetch('/api/admin/record-audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
  } catch {
    // Non-blocking
  }

  return entry;
}
