import React, { useState } from 'react';
import { WeeklyReviewData, PersonalActionItem } from '../../types/companion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Save,
  Check,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from 'lucide-react';

interface WeeklyReviewViewProps {
  userId: string;
  reviews: WeeklyReviewData[];
  actions: PersonalActionItem[];
  onSaveReview: (review: WeeklyReviewData) => Promise<void>;
}

export const WeeklyReviewView: React.FC<WeeklyReviewViewProps> = ({
  userId,
  reviews,
  actions,
  onSaveReview,
}) => {
  const currentWeekNumber = Math.min(12, Math.max(1, Math.ceil((Date.now() - new Date('2026-11-15').getTime()) / (1000 * 60 * 60 * 24 * 7)) + 1));

  const completedActionsList = actions.filter((a) => a.completed).map((a) => a.title);
  const pendingActionsList = actions.filter((a) => !a.completed).map((a) => a.title);

  // Form State
  const [intended, setIntended] = useState(
    pendingActionsList.length > 0 ? pendingActionsList.join(', ') : 'Progress on core 90-day intentions'
  );
  const [completed, setCompleted] = useState(
    completedActionsList.length > 0 ? completedActionsList.join(', ') : ''
  );
  const [proudOf, setProudOf] = useState('');
  const [gotInTheWay, setGotInTheWay] = useState('');
  const [learned, setLearned] = useState('');
  const [needsToChange, setNeedsToChange] = useState('');
  const [topActions, setTopActions] = useState('');

  const [saving, setSaving] = useState(false);
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const handleSave = async (isDraft: boolean) => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const review: WeeklyReviewData = {
        id: 'review-w' + currentWeekNumber + '-' + Date.now(),
        userId,
        weekNumber: currentWeekNumber,
        intended,
        completed,
        proudOf,
        gotInTheWay,
        learned,
        needsToChange,
        topActions,
        isDraft,
        createdAt: now,
        updatedAt: now,
      };

      await onSaveReview(review);
      setSuccessNote(isDraft ? 'Draft saved safely.' : 'Weekly review submitted! You are grounded for the week ahead.');
      setTimeout(() => setSuccessNote(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleShareWeeklyReflectionOnWhatsApp = () => {
    const text = [
      `🌿 *THE RESET COMPANION — Week ${currentWeekNumber} Reflection*`,
      ``,
      `🏆 *Proud of:* ${proudOf || 'Showing up consistently and taking mindful action'}`,
      `💡 *Key Lesson Learned:* ${learned || 'Continuity over perfection'}`,
      `🔄 *Adjusting:* ${needsToChange || 'Refining daily pace'}`,
      ``,
      `🎯 *Top 3 Priorities for Next Week:*`,
      `${topActions || '1. Focus on core daily actions'}`,
      ``,
      `✨ _"Don't start over. Start wiser."_`,
      `https://thereset.startwiser.com/companion`,
    ].join('\n');
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-[#C96B4B]">
            Continuous Reflection • Week {currentWeekNumber}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
            Weekly Planning & Review
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
            Take 3 to 5 non-judgmental minutes to reflect on this week and clarify your next direction.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShareWeeklyReflectionOnWhatsApp}
            className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100/70 text-xs font-semibold text-emerald-900 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
            title="Share your reflection summary with your accountability partner or group on WhatsApp"
          >
            <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
            <span>WhatsApp Summary</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={saving}
            className="px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
            <span>Complete Review</span>
          </button>
        </div>
      </div>

      {successNote && (
        <div className="p-3.5 rounded-2xl bg-[#542F3A] text-white text-xs sm:text-sm flex items-center gap-2 shadow-md">
          <Sparkles className="w-4 h-4 text-[#D8B985]" />
          <span>{successNote}</span>
        </div>
      )}

      {/* Action Summary Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 sm:p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
        <div className="p-3.5 rounded-2xl bg-[#F7F2EA] border border-stone-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Planned Actions</span>
          <p className="font-serif text-2xl font-bold text-[#542F3A] mt-1 tabular-nums">
            {actions.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-0.5">Anchored across your goals</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Completed Actions</span>
          <p className="font-serif text-2xl font-bold text-emerald-800 mt-1 tabular-nums">
            {completedActionsList.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-0.5">Real movements logged</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-600">Continuity Rhythm</span>
          <p className="font-serif text-2xl font-bold text-stone-800 mt-1 tabular-nums">
            {pendingActionsList.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-0.5">Flexible for next week</p>
        </div>
      </div>

      {/* The 7 Guided Prompts */}
      <div className="space-y-4">
        {/* Prompt 1 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            1. What did I intend to do?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            Auto-populated from your planned actions. Feel free to refine or edit.
          </p>
          <textarea
            rows={2}
            value={intended}
            onChange={(e) => setIntended(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>

        {/* Prompt 2 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            2. What did I complete?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            Recognize the actions you finished, however small.
          </p>
          <textarea
            rows={2}
            value={completed}
            onChange={(e) => setCompleted(e.target.value)}
            placeholder="Record the actions or milestones you achieved..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>

        {/* Prompt 3 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            3. What progress am I proud of?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            A shift in perspective, a boundary held, a calm moment, or an intentional step.
          </p>
          <textarea
            rows={2}
            value={proudOf}
            onChange={(e) => setProudOf(e.target.value)}
            placeholder="What felt like a genuine win or breakthrough?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>

        {/* Prompt 4 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            4. What got in the way?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            Observe without judgment: fatigue, friction, interruptions, or unrealistic scope.
          </p>
          <textarea
            rows={2}
            value={gotInTheWay}
            onChange={(e) => setGotInTheWay(e.target.value)}
            placeholder="What created resistance or diverted your energy?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>

        {/* Prompt 5 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            5. What did I learn?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            Setbacks are tuition. What wisdom came from this week&apos;s events?
          </p>
          <textarea
            rows={2}
            value={learned}
            onChange={(e) => setLearned(e.target.value)}
            placeholder="Key insight to carry forward..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>

        {/* Prompt 6 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            6. What needs to change?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            Adjusting the pace, saying no to something, or asking for help.
          </p>
          <textarea
            rows={2}
            value={needsToChange}
            onChange={(e) => setNeedsToChange(e.target.value)}
            placeholder="One practical adjustment for next week..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>

        {/* Prompt 7 */}
        <div className="p-5 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
          <label className="block font-serif text-base font-bold text-[#542F3A] mb-1">
            7. What are my three most important actions for next week?
          </label>
          <p className="text-xs text-stone-500 mb-2.5 font-normal">
            Limit yourself to 3 clear, manageable anchor movements.
          </p>
          <textarea
            rows={3}
            value={topActions}
            onChange={(e) => setTopActions(e.target.value)}
            placeholder="1. ...&#10;2. ...&#10;3. ..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
          />
        </div>
      </div>

      {/* Review History Accordion */}
      {reviews.length > 0 && (
        <div className="p-5 rounded-3xl bg-white border border-stone-200">
          <button
            type="button"
            onClick={() => setHistoryOpen(!historyOpen)}
            className="w-full flex items-center justify-between text-left font-serif font-bold text-base text-stone-800 cursor-pointer"
          >
            <span>Past Weekly Reviews ({reviews.length})</span>
            {historyOpen ? <ChevronUp className="w-4 h-4 text-stone-500" /> : <ChevronDown className="w-4 h-4 text-stone-500" />}
          </button>

          {historyOpen && (
            <div className="mt-4 pt-4 border-t border-stone-100 space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 text-xs">
                  <div className="flex items-center justify-between font-semibold text-stone-900 mb-1">
                    <span>Week {r.weekNumber} Review</span>
                    <span className="text-[10px] text-stone-500 font-mono">
                      {new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  {r.proudOf && <p className="text-stone-600"><strong className="text-stone-700">Proud of:</strong> {r.proudOf}</p>}
                  {r.topActions && <p className="text-stone-600 mt-1"><strong className="text-stone-700">Next Priorities:</strong> {r.topActions}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
