import React, { useState } from 'react';
import { TeamCharterData } from '../../types/companion';
import {
  FileText,
  Printer,
  X,
  Save,
  CheckCircle2,
  Sparkles,
  History,
  Users,
} from 'lucide-react';

interface TeamCharterModalProps {
  isOpen: boolean;
  onClose: () => void;
  charter: TeamCharterData;
  teamName: string;
  authorName: string;
  onSaveCharter: (charter: TeamCharterData) => Promise<void>;
}

export const TeamCharterModal: React.FC<TeamCharterModalProps> = ({
  isOpen,
  onClose,
  charter,
  teamName,
  authorName,
  onSaveCharter,
}) => {
  const [purpose, setPurpose] = useState(charter.purpose || '');
  const [sharedPriorities, setSharedPriorities] = useState(charter.sharedPriorities || '');
  const [lessonsLearned, setLessonsLearned] = useState(charter.lessonsLearned || '');
  const [startAction, setStartAction] = useState(charter.startStopContinue?.start || '');
  const [stopAction, setStopAction] = useState(charter.startStopContinue?.stop || '');
  const [continueAction, setContinueAction] = useState(charter.startStopContinue?.continue || '');
  const [changeAction, setChangeAction] = useState(charter.startStopContinue?.change || '');
  const [workingNorms, setWorkingNorms] = useState(charter.workingNorms || '');
  const [progressMeasures, setProgressMeasures] = useState(charter.progressMeasures || '');
  const [reviewSchedule, setReviewSchedule] = useState(charter.reviewSchedule || '');
  const [continuityRecovery, setContinuityRecovery] = useState(charter.continuityRecovery || '');

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const updatedRevisions = [
        ...(charter.revisions || []),
        {
          authorName: authorName || 'Team Member',
          timestamp: now,
          summary: `Updated version ${charter.version + 1}`,
        },
      ];

      const updated: TeamCharterData = {
        ...charter,
        purpose,
        sharedPriorities,
        lessonsLearned,
        startStopContinue: {
          start: startAction,
          stop: stopAction,
          continue: continueAction,
          change: changeAction,
        },
        workingNorms,
        progressMeasures,
        reviewSchedule,
        continuityRecovery,
        lastModifiedBy: authorName || 'Team Member',
        updatedAt: now,
        version: charter.version + 1,
        revisions: updatedRevisions,
      };

      await onSaveCharter(updated);
      setNotice('Team Reset Charter updated successfully!');
      setTimeout(() => setNotice(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-3xl bg-[#F7F2EA] rounded-3xl border border-stone-200/90 shadow-2xl p-6 sm:p-9 text-[#292725] max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-stone-200 pb-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1 rounded-md bg-[#542F3A] text-white">
                <FileText className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C96B4B]">
                Team Reset Charter Generator
              </span>
              <span className="text-xs text-stone-400 font-mono">v{charter.version}</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">{teamName} Charter</h3>
            <p className="text-xs text-stone-500 font-normal">
              Shared direction, mutual agreements, and collective continuity protocols for the 90-day journey.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="p-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 shadow-2xs cursor-pointer"
              title="Print / Save as PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              type="button"
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {notice && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#542F3A] text-white text-xs sm:text-sm flex items-center gap-2 shadow-md">
            <Sparkles className="w-4 h-4 text-[#D8B985]" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Group Purpose */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              1. Group Purpose & Shared Direction
            </label>
            <p className="text-[11px] text-stone-500 font-normal">
              Why this cohort matters to our team and what collective impact we are aligning towards.
            </p>
            <textarea
              rows={3}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Our team commits to intentional alignment..."
              className="w-full p-3 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
            />
          </div>

          {/* Section 2: 3 to 5 Priorities */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              2. 3 to 5 Core 90-Day Team Priorities
            </label>
            <p className="text-[11px] text-stone-500 font-normal">
              High-level strategic deliverables and collective milestones.
            </p>
            <textarea
              rows={3}
              value={sharedPriorities}
              onChange={(e) => setSharedPriorities(e.target.value)}
              placeholder="1. Priority One (Owner)&#10;2. Priority Two (Owner)&#10;3. Priority Three (Owner)"
              className="w-full p-3 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
            />
          </div>

          {/* Section 3: Start, Stop, Continue, Change */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              3. Actions to Start, Stop, Continue & Change
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] font-semibold text-emerald-800 mb-1">Start Doing</span>
                <input
                  type="text"
                  value={startAction}
                  onChange={(e) => setStartAction(e.target.value)}
                  placeholder="e.g. Asynchronous Friday check-in"
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs"
                />
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-red-800 mb-1">Stop Doing</span>
                <input
                  type="text"
                  value={stopAction}
                  onChange={(e) => setStopAction(e.target.value)}
                  placeholder="e.g. Late-night work messaging"
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs"
                />
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-stone-800 mb-1">Continue Doing</span>
                <input
                  type="text"
                  value={continueAction}
                  onChange={(e) => setContinueAction(e.target.value)}
                  placeholder="e.g. Honest retro feedback"
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs"
                />
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-amber-800 mb-1">Change / Adapt</span>
                <input
                  type="text"
                  value={changeAction}
                  onChange={(e) => setChangeAction(e.target.value)}
                  placeholder="e.g. Shorten standups to 15 min"
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Working Norms & Review Schedule */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              4. Shared Working Norms & Review Rhythm
            </label>
            <div className="space-y-3">
              <div>
                <span className="block text-[11px] font-semibold text-stone-600 mb-1">Working Norms</span>
                <textarea
                  rows={2}
                  value={workingNorms}
                  onChange={(e) => setWorkingNorms(e.target.value)}
                  placeholder="e.g. Psychological safety, transparent roadblocks, respectful listening"
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
                />
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-stone-600 mb-1">Review Schedule</span>
                <input
                  type="text"
                  value={reviewSchedule}
                  onChange={(e) => setReviewSchedule(e.target.value)}
                  placeholder="e.g. Every second Tuesday at 10:00 AM"
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Continuity & Recovery Process */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#542F3A]">
              5. Collective Continuity & Recovery Process
            </label>
            <p className="text-[11px] text-stone-500 font-normal">
              How our team responds when milestones are delayed: non-punitive support, task resizing, and re-anchoring.
            </p>
            <textarea
              rows={2}
              value={continuityRecovery}
              onChange={(e) => setContinuityRecovery(e.target.value)}
              placeholder="When an action slips, the owner flags 'Needs support' without fear. The team assists in restructuring."
              className="w-full p-3 rounded-xl border border-stone-300 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
            />
          </div>

          {/* Revisions History Log */}
          {charter.revisions && charter.revisions.length > 0 && (
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-stone-700 mb-2">
                <History className="w-3.5 h-3.5" />
                <span>Revision History ({charter.revisions.length})</span>
              </div>
              <div className="space-y-1 text-stone-500">
                {charter.revisions.slice(-3).map((rev, i) => (
                  <div key={i} className="flex justify-between text-[11px]">
                    <span>{rev.authorName} — {rev.summary}</span>
                    <span className="font-mono">{new Date(rev.timestamp).toLocaleDateString('en-GB')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Save */}
          <div className="pt-3 border-t border-stone-200 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save & Update Charter'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
