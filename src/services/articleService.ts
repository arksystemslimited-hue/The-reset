import { db, doc, collection, getDocs, setDoc, deleteDoc, getDoc } from './firebase';
import { ArticleItem, ArticleSubmission, AdminAuditLogEntry, SubmissionStatus } from '../types/companion';
import { INSIGHTS_ARTICLES, InsightArticle } from '../data/insightsData';

const LOCAL_ARTICLES_KEY = 'the_reset_editorial_articles_v1';
const LOCAL_SUBMISSIONS_KEY = 'the_reset_member_submissions_v1';
const LOCAL_AUDIT_LOGS_KEY = 'the_reset_admin_audit_logs_v1';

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

// -------------------------------------------------------------
// Articles Management (CMS)
// -------------------------------------------------------------

export async function getAllArticles(): Promise<ArticleItem[]> {
  const bySlug = new Map<string, ArticleItem>();

  // 1. Always start with seed library so curated essays are always available
  for (const seed of getInitialSeedArticles()) {
    bySlug.set(seed.slug, seed);
  }

  // 2. Merge local browser cache
  if (typeof window !== 'undefined') {
    const local = localStorage.getItem(LOCAL_ARTICLES_KEY);
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item?.slug) bySlug.set(item.slug, item);
          }
        }
      } catch {
        // ignore corrupt cache
      }
    }
  }

  // 3. Merge server-synced articles (/api/articles) for incognito/shared browsers
  try {
    const res = await fetch('/api/articles');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.articles)) {
        for (const item of data.articles) {
          if (item?.slug) bySlug.set(item.slug, item);
        }
      }
    }
  } catch {
    // non-blocking
  }

  // 4. Merge Firestore articles (authoritative published & draft CMS records)
  try {
    const colRef = collection(db, 'articles');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      snap.forEach((d) => {
        const item = d.data() as ArticleItem;
        if (item?.slug) bySlug.set(item.slug, item);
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

  // Sort latest updated first
  return merged.sort(
    (a, b) =>
      new Date(b.updatedAt || b.publishedDate).getTime() -
      new Date(a.updatedAt || a.publishedDate).getTime()
  );
}

export async function getPublishedArticles(): Promise<ArticleItem[]> {
  const all = await getAllArticles();
  return all.filter((a) => a.status === 'published');
}

export async function getArticleBySlug(slug: string): Promise<ArticleItem | null> {
  const cleanSlug = decodeURIComponent(String(slug || '')).replace(/^\/+|\/+$/g, '');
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

  const all = await getAllArticles();
  const match = all.find((a) => a.slug === cleanSlug && (!a.status || a.status === 'published'));
  return match || null;
}

export async function saveArticle(
  articleData: Partial<ArticleItem> & { title: string },
  actorEmail: string
): Promise<ArticleItem> {
  const now = new Date().toISOString();
  const dateOnly = now.split('T')[0];

  const slug = (
    articleData.slug ||
    articleData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  );

  const existingAll = await getAllArticles();
  const existing = existingAll.find((a) => a.id === articleData.id || a.slug === slug);

  const savedItem: ArticleItem = {
    id: articleData.id || existing?.id || `art-${slug}`,
    slug,
    title: articleData.title.trim(),
    metaTitle: articleData.metaTitle || `${articleData.title.trim()} | The Reset`,
    metaDescription: articleData.metaDescription || articleData.summary || 'A guide by The Reset.',
    summary: articleData.summary || '',
    category: (articleData.category as any) || 'Reflection',
    readingTimeMinutes: articleData.readingTimeMinutes || Math.max(3, Math.round((articleData.markdownContent?.length || 500) / 750)),
    publishedDate: articleData.status === 'published' ? (existing?.publishedDate || dateOnly) : (existing?.publishedDate || dateOnly),
    updatedDate: dateOnly,
    author: articleData.author || {
      name: 'The Reset Editorial Team',
      role: 'Curators of Reflective Living & Well-Being',
    },
    keywords: articleData.keywords || [articleData.category || 'personal growth', 'the reset'],
    keyTakeaways: articleData.keyTakeaways || [],
    contentSections: articleData.contentSections || [
      {
        heading: articleData.title,
        paragraphs: (articleData.markdownContent || articleData.summary || '')
          .split('\n\n')
          .filter(Boolean),
      },
    ],
    markdownContent: articleData.markdownContent,
    status: articleData.status || 'draft',
    relatedSlugs: articleData.relatedSlugs || [],
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const updatedAll = existingAll.some((a) => a.id === savedItem.id)
    ? existingAll.map((a) => (a.id === savedItem.id ? savedItem : a))
    : [savedItem, ...existingAll];

  localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(updatedAll));

  try {
    const docRef = doc(db, 'articles', savedItem.id);
    await setDoc(docRef, savedItem, { merge: true });
  } catch (err) {
    console.warn('Firestore save article sync:', err);
  }

  // Sync to Express server articles store so dynamic OG cards and shared links resolve immediately
  try {
    await fetch('/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ article: savedItem }),
    });
  } catch {
    // Non-blocking fallback
  }

  // Audit record
  await recordAuditLog(
    savedItem.status === 'published' ? 'publish_article' : 'save_article_draft',
    savedItem.id,
    `Article "${savedItem.title}" saved with status: ${savedItem.status}`,
    actorEmail
  );

  return savedItem;
}

export async function deleteArticle(articleId: string, actorEmail: string): Promise<boolean> {
  const existingAll = await getAllArticles();
  const target = existingAll.find((a) => a.id === articleId || a.slug === articleId);
  const updatedAll = existingAll.filter((a) => a.id !== articleId && a.slug !== articleId);

  localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(updatedAll));

  try {
    if (target) {
      await deleteDoc(doc(db, 'articles', target.id));
    }
  } catch (err) {
    console.warn('Firestore delete article sync:', err);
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

  if (list.length === 0) {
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
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(updated));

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
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(allUpdated));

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

  // If approved, create/publish the article in the main editorial collection!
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
    reviewerNotes: reviewerNotes.trim() || (decision === 'approved' ? 'Approved and published to The Reset Insights.' : null),
    reviewedBy: actorEmail,
    reviewedAt: now,
    publishedArticleSlug: publishedSlug || target.publishedArticleSlug,
    updatedAt: now,
  };

  const allUpdated = existing.map((s) => (s.id === submissionId ? updatedSubmission : s));
  localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(allUpdated));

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

  if (logs.length === 0) {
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
    actorEmail: actorEmail || 'thereset.startwiser@gmail.com',
    targetId,
    details,
    timestamp: new Date().toISOString(),
  };

  // Local storage cache
  try {
    const local = localStorage.getItem(LOCAL_AUDIT_LOGS_KEY);
    const existing = local ? JSON.parse(local) : [];
    const updated = [entry, ...existing].slice(0, 300);
    localStorage.setItem(LOCAL_AUDIT_LOGS_KEY, JSON.stringify(updated));
  } catch {}

  // Firestore audit log recording (for verified admin sessions)
  try {
    await setDoc(doc(db, 'admin_audit_logs', entry.id), entry);
  } catch {
    // Non-blocking when passcode-only session
  }

  // Server recording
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
