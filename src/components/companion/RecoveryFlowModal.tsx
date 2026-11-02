import React, { useState } from 'react';
import { PersonalActionItem, PersonalGoalItem } from '../../types/companion';
import {
  LifeBuoy,
  X,
  ArrowRight,
  Clock,
  Minimize2,
  ListPlus,
  PauseCircle,
  Edit3,
  MessageCircle,
  CheckCircle2,
  HeartHandshake,
} from 'lucide-react';

interface RecoveryFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: PersonalActionItem | null;
  goals: PersonalGoalItem[];
  onReschedule: (actionId: string, newDate: string) => Promise<void>;
  onMakeSmaller: (actionId: string, newTitle: string) => Promise<void>;
  onPauseGoal: (goalId: string) => Promise<void>;
  onReviseGoal: (goalId: string, newTitle: string) => Promise<void>;
}

export const RecoveryFlowModal: React.FC<RecoveryFlowModalProps> = ({
  isOpen,
  onClose,
  action,
  goals,
  onReschedule,
  onMakeSmaller,
  onPauseGoal,
  onReviseGoal,
}) => {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  // Form inputs for pathways
  const [newDate, setNewDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [smallerTitle, setSmallerTitle] = useState('');
  const [revisedGoalTitle, setRevisedGoalTitle] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedNotice, setCompletedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const matchedGoal = goals.find((g) => g.id === action?.goalId);

  const reasons = [
    { id: 'too_much', label: 'I had too much to do.' },
    { id: 'too_ambitious', label: 'The action was too ambitious.' },
    { id: 'unexpected', label: 'Something unexpected happened.' },
    { id: 'need_help', label: 'I need help.' },
    { id: 'priorities_changed', label: 'My priorities have changed.' },
    { id: 'other', label: 'I want to choose another reason.' },
  ];

  const handleApplyResolution = async () => {
    setSubmitting(true);
    try {
      if (selectedPath === 'reschedule' && action) {
        await onReschedule(action.id, newDate);
        setCompletedNotice('Action rescheduled. Take a deep breath and start anew.');
      } else if (selectedPath === 'shrink' && action) {
        await onMakeSmaller(action.id, smallerTitle || (action.title + ' (Gentle 10-min step)'));
        setCompletedNotice('Action reduced to a bite-sized micro-step.');
      } else if (selectedPath === 'pause' && matchedGoal) {
        await onPauseGoal(matchedGoal.id);
        setCompletedNotice('Goal gracefully paused. You can resume whenever you are ready.');
      } else if (selectedPath === 'revise' && matchedGoal) {
        await onReviseGoal(matchedGoal.id, revisedGoalTitle || matchedGoal.title);
        setCompletedNotice('Goal intentions updated to match your current season.');
      } else if (selectedPath === 'partner') {
        const text = `Hi, I'm reaching out from The Reset. I got delayed on my action ("${action?.title || 'my goal'}") and wanted to check in for a quick perspective or encouragement.`;
        navigator.clipboard.writeText(text);
        setCompletedNotice('Accountability support message copied to your clipboard!');
      }

      setTimeout(() => {
        onClose();
        setSelectedReason(null);
        setSelectedPath(null);
        setCompletedNotice(null);
      }, 2000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-[#F7F2EA] rounded-3xl border border-stone-200/90 shadow-2xl p-6 sm:p-8 text-[#292725] max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#542F3A]/10 text-[#542F3A]">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C96B4B]">
                The Reset Recovery Flow
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#542F3A]">Gentle Re-Alignment</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Signature Prompt */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs mb-6">
          <p className="font-serif text-base sm:text-lg font-semibold text-[#542F3A] leading-snug">
            &ldquo;Life happens. You can adjust the plan without giving up on what matters.&rdquo;
          </p>
          <p className="text-xs text-stone-500 mt-1.5 font-normal">
            Falling behind is natural data, not a character failure. No streaks are reset. We focus on continuity and your next calm movement.
          </p>
        </div>

        {completedNotice ? (
          <div className="py-8 text-center animate-in zoom-in-95">
            <CheckCircle2 className="w-12 h-12 text-[#C96B4B] mx-auto mb-3" />
            <p className="font-serif text-xl font-bold text-[#542F3A] mb-1">{completedNotice}</p>
            <p className="text-xs text-stone-500">Returning to your dashboard...</p>
          </div>
        ) : (
          <>
            {/* Step 1: Why did it pause? */}
            <div className="mb-6">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-2">
                Step 1: What felt true for you?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {reasons.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedReason(r.id)}
                    className={`p-3 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                      selectedReason === r.id
                        ? 'border-[#542F3A] bg-[#542F3A] text-white shadow-xs'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {selectedReason === 'other' && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Describe in your own words..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
                  />
                </div>
              )}
            </div>

            {/* Step 2: Next gentle resolution */}
            {selectedReason && (
              <div className="mb-6 animate-in fade-in duration-150">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-2">
                  Step 2: Choose your kind next step
                </label>

                <div className="space-y-2">
                  {/* Reschedule */}
                  <label
                    onClick={() => setSelectedPath('reschedule')}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedPath === 'reschedule'
                        ? 'border-[#542F3A] bg-white shadow-xs'
                        : 'border-stone-200 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <Clock className="w-4 h-4 text-[#542F3A] mt-0.5 shrink-0" />
                    <div className="w-full">
                      <p className="text-xs font-semibold text-stone-900">Reschedule the action</p>
                      <p className="text-[11px] text-stone-500">Pick a new calm date when bandwidth opens up.</p>
                      {selectedPath === 'reschedule' && (
                        <div className="mt-2.5">
                          <input
                            type="date"
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-[#C96B4B]"
                          />
                        </div>
                      )}
                    </div>
                  </label>

                  {/* Make smaller */}
                  <label
                    onClick={() => setSelectedPath('shrink')}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedPath === 'shrink'
                        ? 'border-[#542F3A] bg-white shadow-xs'
                        : 'border-stone-200 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <Minimize2 className="w-4 h-4 text-[#542F3A] mt-0.5 shrink-0" />
                    <div className="w-full">
                      <p className="text-xs font-semibold text-stone-900">Reduce to a 5-minute micro-step</p>
                      <p className="text-[11px] text-stone-500">Lower the threshold of effort so momentum restarts.</p>
                      {selectedPath === 'shrink' && (
                        <div className="mt-2.5">
                          <input
                            type="text"
                            value={smallerTitle}
                            onChange={(e) => setSmallerTitle(e.target.value)}
                            placeholder="e.g. Spend just 5 minutes reviewing notes"
                            className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-[#C96B4B]"
                          />
                        </div>
                      )}
                    </div>
                  </label>

                  {/* Pause Goal */}
                  {matchedGoal && (
                    <label
                      onClick={() => setSelectedPath('pause')}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedPath === 'pause'
                          ? 'border-[#542F3A] bg-white shadow-xs'
                          : 'border-stone-200 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <PauseCircle className="w-4 h-4 text-[#542F3A] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-stone-900">Pause this goal temporarily</p>
                        <p className="text-[11px] text-stone-500">Take this off your active plate without deleting it.</p>
                      </div>
                    </label>
                  )}

                  {/* Revise Goal */}
                  {matchedGoal && (
                    <label
                      onClick={() => setSelectedPath('revise')}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedPath === 'revise'
                          ? 'border-[#542F3A] bg-white shadow-xs'
                          : 'border-stone-200 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <Edit3 className="w-4 h-4 text-[#542F3A] mt-0.5 shrink-0" />
                      <div className="w-full">
                        <p className="text-xs font-semibold text-stone-900">Revise the goal to fit your reality</p>
                        <p className="text-[11px] text-stone-500">Update what 90-day progress means for you.</p>
                        {selectedPath === 'revise' && (
                          <div className="mt-2.5">
                            <input
                              type="text"
                              value={revisedGoalTitle}
                              onChange={(e) => setRevisedGoalTitle(e.target.value)}
                              placeholder={matchedGoal.title}
                              className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-[#C96B4B]"
                            />
                          </div>
                        )}
                      </div>
                    </label>
                  )}

                  {/* Ask for support */}
                  <label
                    onClick={() => setSelectedPath('partner')}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedPath === 'partner'
                        ? 'border-[#542F3A] bg-white shadow-xs'
                        : 'border-stone-200 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <HeartHandshake className="w-4 h-4 text-[#542F3A] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-stone-900">Ask an accountability partner for support</p>
                      <p className="text-[11px] text-stone-500">Copy an easy message to send to your team or friend.</p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-stone-200 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedPath || submitting}
                onClick={handleApplyResolution}
                className="w-2/3 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md disabled:opacity-40 cursor-pointer transition-colors"
              >
                {submitting ? 'Updating Plan...' : 'Apply Recovery Step'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
