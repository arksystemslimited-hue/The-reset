import React, { useState } from 'react';
import {
  X,
  Save,
  Send,
  Eye,
  FileText,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  User,
  Tag,
} from 'lucide-react';
import { ArticleItem, ArticleStatus } from '../types/companion';
import {
  saveArticleWithStatus,
  deleteArticle,
  sanitizeArticleSlug,
  ArticleSaveOutcome,
} from '../services/articleService';
import { isVerifiedFirebaseAdmin } from '../services/registrationService';

interface ArticleEditorModalProps {
  article: ArticleItem | null; // null for new article
  onClose: () => void;
  onSaved: (article: ArticleItem, outcome?: ArticleSaveOutcome) => void;
  onDeleted?: (id: string) => void;
  actorEmail: string;
}

const CATEGORIES = [
  'Reflection',
  'Habits',
  'Financial Well-Being',
  'Health & Vitality',
  'Planning',
  'Community',
  'Leadership',
] as const;

export const ArticleEditorModal: React.FC<ArticleEditorModalProps> = ({
  article,
  onClose,
  onSaved,
  onDeleted,
  actorEmail,
}) => {
  const isEditing = Boolean(article && article.id);

  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [title, setTitle] = useState(article?.title || '');
  const [slug, setSlug] = useState(article?.slug || '');
  const [category, setCategory] = useState<any>(article?.category || 'Reflection');
  const [summary, setSummary] = useState(article?.summary || '');
  const [readingTimeMinutes, setReadingTimeMinutes] = useState(article?.readingTimeMinutes || 5);
  const [authorName, setAuthorName] = useState(article?.author?.name || 'The Reset Editorial Team');
  const [authorRole, setAuthorRole] = useState(article?.author?.role || 'Curators of Reflective Living');
  const [contentBody, setContentBody] = useState(() => {
    if (article?.markdownContent) return article.markdownContent;
    if (article?.contentSections && article.contentSections.length > 0) {
      return article.contentSections
        .map((sec) => `## ${sec.heading}\n\n${sec.paragraphs.join('\n\n')}`)
        .join('\n\n');
    }
    return '';
  });
  const [takeawaysText, setTakeawaysText] = useState((article?.keyTakeaways || []).join('\n'));
  const [status, setStatus] = useState<ArticleStatus>(article?.status || 'draft');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCloudVerified = isVerifiedFirebaseAdmin();

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing || !slug) {
      setSlug(sanitizeArticleSlug(val));
    }
  };

  const handleSave = async (targetStatus?: ArticleStatus) => {
    if (!title.trim()) {
      setError('Article title is required.');
      return;
    }
    if (!summary.trim()) {
      setError('Article summary is required for SEO and preview cards.');
      return;
    }
    setError(null);
    setSaving(true);

    try {
      const finalStatus = targetStatus || status;
      const takeaways = takeawaysText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean);

      const cleanBody = contentBody.trim();
      let sections: Array<{ heading: string; paragraphs: string[] }> = [];

      if (cleanBody) {
        const hasMarkdownHeadings = /(?:^|\n)##\s+/.test(cleanBody);
        if (hasMarkdownHeadings) {
          sections = cleanBody
            .split(/(?:^|\n)##\s+/g)
            .map((chunk) => chunk.trim())
            .filter(Boolean)
            .map((chunk, idx) => {
              const lines = chunk.split('\n');
              const firstLine = lines[0].trim();
              const restText = lines.slice(1).join('\n').trim();
              const paragraphs = restText
                ? restText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
                : [];
              // Handle any leading prose before the first ## heading
              if (idx === 0 && !cleanBody.startsWith('## ')) {
                const allParas = chunk.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
                return {
                  heading: title.trim(),
                  paragraphs: allParas,
                };
              }
              return {
                heading: firstLine || title.trim(),
                paragraphs: paragraphs.length > 0 ? paragraphs : restText ? [restText] : [],
              };
            });
        } else {
          sections = [
            {
              heading: title.trim(),
              paragraphs: cleanBody.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
            },
          ];
        }
      }

      const cleanSlug = sanitizeArticleSlug(slug || title);

      const outcome = await saveArticleWithStatus(
        {
          id: article?.id,
          title: title.trim(),
          slug: cleanSlug,
          category,
          summary: summary.trim(),
          metaTitle: `${title.trim()} | The Reset`,
          metaDescription: summary.trim(),
          readingTimeMinutes: Number(readingTimeMinutes) || 5,
          author: {
            name: authorName.trim(),
            role: authorRole.trim(),
          },
          markdownContent: contentBody,
          contentSections:
            sections.length > 0 ? sections : [{ heading: title.trim(), paragraphs: [summary.trim()] }],
          keyTakeaways: takeaways,
          status: finalStatus,
        },
        actorEmail
      );

      onSaved(outcome.article, outcome);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save article.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!article?.id) return;
    setSaving(true);
    try {
      await deleteArticle(article.id, actorEmail);
      if (onDeleted) onDeleted(article.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#F7F2EA] shrink-0">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#542F3A]">
              Editorial Content Management
            </span>
            <h2 className="font-serif text-xl font-bold text-[#542F3A]">
              {isEditing ? 'Edit Editorial Article' : 'Compose New Article'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-stone-200/80 p-0.5 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'edit' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Editor</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'preview' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Live Preview</span>
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!isCloudVerified && (
          <div className="px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              <strong>Passcode session notice:</strong> Connect <strong>Google Admin Sync</strong> in the Admin Portal so your published article saves permanently to Cloud Firestore for every visitor across all devices.
            </span>
          </div>
        )}

        {error && (
          <div className="px-6 py-3 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'edit' ? (
            <div className="space-y-5">
              {/* Title & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Article Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Reflections on Courage & Daily Momentum"
                    className="w-full px-4 py-2.5 rounded-lg border border-stone-300 text-sm focus:outline-hidden focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="reflections-on-courage"
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 font-mono text-xs focus:outline-hidden focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B]"
                  />
                </div>
              </div>

              {/* Category, Read Time & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Reading Time (Minutes)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={readingTimeMinutes}
                    onChange={(e) => setReadingTimeMinutes(parseInt(e.target.value, 10) || 5)}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Publication State
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                    className="w-full px-3 py-2.5 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
                  >
                    <option value="draft">Draft (Private in CMS)</option>
                    <option value="published">Published (Live on Public Insights)</option>
                    <option value="archived">Archived (Unlisted)</option>
                  </select>
                </div>
              </div>

              {/* Author Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="The Reset Editorial Team"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Author Role / Credential
                  </label>
                  <input
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    placeholder="Curators of Reflective Living & Well-Being"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                  />
                </div>
              </div>

              {/* Summary / Excerpt */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Summary / Excerpt (Used for Meta Description &amp; Card Previews)
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="A concise, compelling overview of the core principle and takeaway..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
                />
              </div>

              {/* Markdown Content */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Article Body &amp; Headings (Markdown supported)
                  </label>
                  <span className="text-[11px] text-stone-400">
                    Use <code className="bg-stone-100 px-1 py-0.5 rounded">## Section Heading</code> for chapters
                  </span>
                </div>
                <textarea
                  rows={12}
                  value={contentBody}
                  onChange={(e) => setContentBody(e.target.value)}
                  placeholder={`## 01. The Trap of Reactive Living\n\nExplain the context and observation...\n\n## 02. The Small Shift That Sustains\n\nOutline the practical steps...`}
                  className="w-full p-4 rounded-xl border border-stone-300 font-mono text-xs leading-relaxed focus:outline-hidden focus:border-[#C96B4B]"
                />
              </div>

              {/* Key Takeaways */}
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Key Takeaways (One per line)
                </label>
                <textarea
                  rows={3}
                  value={takeawaysText}
                  onChange={(e) => setTakeawaysText(e.target.value)}
                  placeholder="Reflection is data collection for compassionate course correction.&#10;Separate direct effort from external headwinds."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                />
              </div>
            </div>
          ) : (
            /* Live Preview View */
            <div className="max-w-2xl mx-auto space-y-8 bg-[#FAF9F6] p-8 rounded-2xl border border-stone-200">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-[#542F3A]">{category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{readingTimeMinutes} min read</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase tracking-wider font-semibold text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded">
                    {status}
                  </span>
                </div>
                <h1 className="font-serif text-3xl font-bold text-[#542F3A] leading-tight">
                  {title || 'Untitled Article'}
                </h1>
                <p className="text-base text-stone-600 leading-relaxed font-serif italic">
                  {summary || 'Article summary will appear here.'}
                </p>
                <div className="pt-2 flex items-center gap-3 text-xs text-stone-600 border-t border-stone-200/80">
                  <div className="w-8 h-8 rounded-full bg-[#542F3A] text-white flex items-center justify-center font-bold text-xs">
                    {authorName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-stone-900">{authorName}</p>
                    <p className="text-stone-500 text-[11px]">{authorRole}</p>
                  </div>
                </div>
              </div>

              {/* Rendered Body Preview */}
              <div className="prose prose-stone text-sm leading-relaxed space-y-4">
                {contentBody
                  ? contentBody.split('\n\n').map((block, idx) => {
                      if (block.startsWith('## ')) {
                        return (
                          <h2
                            key={idx}
                            className="font-display text-xl font-bold text-stone-900 pt-4 pb-1 border-b border-stone-200"
                          >
                            {block.replace('## ', '')}
                          </h2>
                        );
                      }
                      return (
                        <p key={idx} className="text-stone-700">
                          {block}
                        </p>
                      );
                    })
                  : <p className="text-stone-400 italic">No content written yet.</p>}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            {isEditing && (
              <>
                {confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-600 font-semibold">Confirm delete?</span>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={saving}
                      className="px-3 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-lg hover:bg-rose-700 cursor-pointer"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-1.5 text-stone-600 text-xs hover:text-stone-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1.5 cursor-pointer py-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Article</span>
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 hover:bg-white transition-all cursor-pointer disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('published')}
              disabled={saving}
              className="px-5 py-2 bg-[#C96B4B] hover:bg-[#B05537] text-white rounded-lg text-xs font-bold tracking-wider uppercase shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-white" />
              <span>{status === 'published' ? 'Update & Publish' : 'Publish Article'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
