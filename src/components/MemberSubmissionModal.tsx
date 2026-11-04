import React, { useState } from 'react';
import {
  X,
  Send,
  Save,
  FileText,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
  MessageSquare,
} from 'lucide-react';
import { ArticleSubmission, SubmissionStatus } from '../types/companion';
import { createMemberSubmission, updateMemberSubmission } from '../services/articleService';

interface MemberSubmissionModalProps {
  submission: ArticleSubmission | null; // null for new submission
  userId: string;
  userName: string;
  userEmail: string;
  onClose: () => void;
  onSaved: (sub: ArticleSubmission) => void;
}

const CATEGORIES = [
  'Reflection',
  'Habits',
  'Financial Well-Being',
  'Health & Vitality',
  'Planning',
  'Community',
  'Leadership',
];

export const MemberSubmissionModal: React.FC<MemberSubmissionModalProps> = ({
  submission,
  userId,
  userName,
  userEmail,
  onClose,
  onSaved,
}) => {
  const isEditing = Boolean(submission && submission.id);

  const [title, setTitle] = useState(submission?.title || '');
  const [category, setCategory] = useState(submission?.category || 'Reflection');
  const [summary, setSummary] = useState(submission?.summary || '');
  const [content, setContent] = useState(submission?.content || '');
  const [takeaways, setTakeaways] = useState((submission?.keyTakeaways || []).join('\n'));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (targetStatus: SubmissionStatus) => {
    if (!title.trim()) {
      setError('Article title is required.');
      return;
    }
    if (!summary.trim()) {
      setError('Article summary is required.');
      return;
    }
    if (!content.trim()) {
      setError('Article content is required.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const takeawayList = takeaways
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean);

      let saved: ArticleSubmission | null = null;
      if (isEditing && submission) {
        saved = await updateMemberSubmission(submission.id, {
          title: title.trim(),
          category,
          summary: summary.trim(),
          content: content.trim(),
          keyTakeaways: takeawayList,
          status: targetStatus,
        });
      } else {
        saved = await createMemberSubmission({
          userId,
          authorName: userName || 'The Reset Member',
          authorEmail: userEmail,
          title: title.trim(),
          category,
          summary: summary.trim(),
          content: content.trim(),
          keyTakeaways: takeawayList,
          status: targetStatus,
        });
      }

      if (saved) {
        onSaved(saved);
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#F7F2EA]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#542F3A]">
              Community Contributions
            </span>
            <h2 className="font-serif text-xl font-bold text-[#542F3A]">
              {isEditing ? 'Revise Article Submission' : 'Submit an Article to The Reset'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reviewer Notes Callout if changes requested */}
        {submission?.status === 'changes_requested' && submission.reviewerNotes && (
          <div className="px-6 py-3.5 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <MessageSquare className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <p className="font-bold">Editorial Reviewer Feedback:</p>
              <p className="mt-0.5 leading-relaxed">{submission.reviewerNotes}</p>
              <p className="mt-1 text-[11px] text-amber-700 font-semibold">
                Please make the requested adjustments below and click &ldquo;Resubmit for Review&rdquo;.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="px-6 py-3 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-stone-600 flex items-center gap-2">
            <Info className="w-4 h-4 text-[#542F3A] shrink-0" />
            <span>
              Articles are reviewed by The Reset editorial curators before publishing to the public Insights section.
            </span>
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Article Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How Establishing a Friday Shutdown Ritual Restored My Weekends"
              className="w-full px-4 py-2.5 rounded-lg border border-stone-300 text-sm focus:outline-hidden focus:border-[#C96B4B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                Primary Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                Author Attribution
              </label>
              <input
                type="text"
                disabled
                value={`${userName || 'Member'} (${userEmail})`}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-stone-100 text-stone-500 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Summary / Kicker
            </label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="A brief 1-2 sentence description of what the reader will learn or gain..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold uppercase tracking-wider text-stone-700">
                Article Body / Content
              </label>
              <span className="text-[11px] text-stone-400">
                Use <code className="bg-stone-100 px-1 py-0.5 rounded">## Subheading</code> for sections
              </span>
            </div>
            <textarea
              rows={10}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Share your experience, observation, or framework...\n\n## Why This Matters\n\nExplain the context...\n\n## The Shift I Made\n\nConcrete actions others can adapt...`}
              className="w-full p-3.5 rounded-xl border border-stone-300 font-mono text-xs leading-relaxed focus:outline-hidden focus:border-[#C96B4B]"
            />
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Key Takeaways (One per line)
            </label>
            <textarea
              rows={3}
              value={takeaways}
              onChange={(e) => setTakeaways(e.target.value)}
              placeholder="Keep the routine under 15 minutes.&#10;Write down open loops before stepping away from work."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-600 hover:bg-white cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSubmit('draft')}
              disabled={saving}
              className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 hover:bg-white transition-all cursor-pointer disabled:opacity-50"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('pending_review')}
              disabled={saving}
              className="px-5 py-2 bg-[#C96B4B] hover:bg-[#B05537] text-white rounded-lg text-xs font-bold tracking-wider uppercase shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-white" />
              <span>{submission?.status === 'changes_requested' ? 'Resubmit for Review' : 'Submit for Review'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
