import React, { useState } from 'react';
import { PersonalActionItem, PersonalGoalItem, UserProfileData } from '../../types/companion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Minimize2,
  HelpCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Send,
  X,
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  ExternalLink,
  Loader2,
  Plus,
} from 'lucide-react';
import {
  sendEmailReminder,
  sendWhatsAppReminder,
} from '../../services/companionService';

interface MyNextStepCardProps {
  action: PersonalActionItem | null;
  goals: PersonalGoalItem[];
  profile?: UserProfileData | null;
  onCompleteAction: (actionId: string) => Promise<void>;
  onRescheduleAction: (actionId: string, newDate: string) => Promise<void>;
  onMakeSmaller: (actionId: string, newTitle: string) => Promise<void>;
  onRecordHelp: (actionId: string, note: string) => Promise<void>;
  onOpenRecovery: () => void;
  onAddNewAction: () => void;
}

export const MyNextStepCard: React.FC<MyNextStepCardProps> = ({
  action,
  goals,
  profile,
  onCompleteAction,
  onRescheduleAction,
  onMakeSmaller,
  onRecordHelp,
  onOpenRecovery,
  onAddNewAction,
}) => {
  const [confirmDoneOpen, setConfirmDoneOpen] = useState(false);
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [smallerModalOpen, setSmallerModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [remindModalOpen, setRemindModalOpen] = useState(false);

  // Quick reminder states
  const [sendingReminder, setSendingReminder] = useState<'email' | 'whatsapp' | null>(null);
  const [reminderNotice, setReminderNotice] = useState<{ type: 'success' | 'error'; text: string; waUrl?: string } | null>(null);
  const [customPhone, setCustomPhone] = useState(profile?.whatsappPhone || '');

  const [newDate, setNewDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [smallerTitle, setSmallerTitle] = useState('');
  const [helpNote, setHelpNote] = useState('');
  const [partnerMessageCopied, setPartnerMessageCopied] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const matchedGoal = goals.find((g) => g.id === action?.goalId);

  const formatDue = (dateStr?: string) => {
    if (!dateStr) return 'Flexible timing';
    const due = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueMidnight = new Date(due);
    dueMidnight.setHours(0, 0, 0, 0);

    const diffDays = Math.round((dueMidnight.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays === -1) return 'Due yesterday (Adjust at your pace)';
    if (diffDays < -1) return `${Math.abs(diffDays)} days past target (You can adjust anytime)`;
    return `Due in ${diffDays} days (${due.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })})`;
  };

  const handleConfirmDone = async () => {
    if (!action) return;
    setSubmitting(true);
    try {
      await onCompleteAction(action.id);
      setConfirmDoneOpen(false);
      setCelebrationMessage('Step completed. One conscious movement forward.');
      setTimeout(() => setCelebrationMessage(null), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action || !newDate) return;
    setSubmitting(true);
    try {
      await onRescheduleAction(action.id, newDate);
      setMoveModalOpen(false);
      setCelebrationMessage('Rescheduled with care. Continuity over perfection.');
      setTimeout(() => setCelebrationMessage(null), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMakeSmallerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action || !smallerTitle.trim()) return;
    setSubmitting(true);
    try {
      await onMakeSmaller(action.id, smallerTitle.trim());
      setSmallerModalOpen(false);
      setCelebrationMessage('Action resized into a gentle, micro-step.');
      setTimeout(() => setCelebrationMessage(null), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!action) return;
    setSubmitting(true);
    try {
      await onRecordHelp(action.id, helpNote);
      setHelpModalOpen(false);
      setCelebrationMessage('Support note recorded. You do not have to do this alone.');
      setTimeout(() => setCelebrationMessage(null), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const copyPartnerText = () => {
    const text = `Hi! I'm working through The Reset Companion. For my current action ("${action?.title}"), I'm looking for a quick accountability check or advice: "${helpNote || 'Checking in on my next step'}". Appreciate your support!`;
    navigator.clipboard.writeText(text);
    setPartnerMessageCopied(true);
    setTimeout(() => setPartnerMessageCopied(false), 2500);
  };

  const handleShareHelpViaWhatsApp = () => {
    const text = `🌿 *THE RESET COMPANION — Accountability Support*\n\nHi! I'm working through The Reset Companion. For my current action (*"${action?.title}"*), I'm reaching out for a quick check-in:\n\n"${helpNote || 'Checking in on my next step. Appreciate your guidance!'}"\n\n✨ _"Don't start over. Start wiser."_\nhttps://thereset.startwiser.com/companion`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleQuickEmailReminder = async () => {
    if (!action || !profile?.email) {
      setReminderNotice({ type: 'error', text: 'No registered participant email found in profile.' });
      return;
    }
    setSendingReminder('email');
    setReminderNotice(null);
    try {
      const res = await sendEmailReminder({
        toEmail: profile.email,
        displayName: profile.displayName || 'Participant',
        actionTitle: action.title,
        dueDate: action.dueDate || 'Today',
        goalTitle: action.goalTitle || matchedGoal?.title || 'Personal Focus Goal',
        category: matchedGoal?.category || 'Focus Priority',
      });
      if (res.success) {
        setReminderNotice({
          type: 'success',
          text: `Email reminder dispatched to ${profile.email}!`,
        });
      } else {
        setReminderNotice({
          type: 'error',
          text: res.error || 'Failed to dispatch email reminder.',
        });
      }
    } finally {
      setSendingReminder(null);
    }
  };

  const handleQuickWhatsAppReminder = async () => {
    if (!action) return;
    const phone = (customPhone || profile?.whatsappPhone || '').trim();
    if (!phone) {
      setReminderNotice({
        type: 'error',
        text: 'Please enter a WhatsApp phone number with country code (e.g. +254 722 161 957).',
      });
      return;
    }
    setSendingReminder('whatsapp');
    setReminderNotice(null);
    try {
      const res = await sendWhatsAppReminder({
        phone,
        displayName: profile?.displayName || 'Friend',
        actionTitle: action.title,
        dueDate: action.dueDate || 'Today',
        goalTitle: action.goalTitle || matchedGoal?.title || 'Personal Focus Goal',
      });
      if (res.success && res.waUrl) {
        window.open(res.waUrl, '_blank', 'noopener,noreferrer');
        setReminderNotice({
          type: 'success',
          text: 'WhatsApp chat opened! If blocked, click the direct link below.',
          waUrl: res.waUrl,
        });
      } else {
        setReminderNotice({
          type: 'error',
          text: res.error || 'Could not format WhatsApp reminder.',
        });
      }
    } finally {
      setSendingReminder(null);
    }
  };

  if (!action) {
    return (
      <div className="p-7 sm:p-9 rounded-3xl bg-white border border-stone-200/90 shadow-xs text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#E9BBA7]/30 text-[#542F3A] flex items-center justify-center mx-auto mb-3 border border-[#E9BBA7]/60">
          <Sparkles className="w-6 h-6 text-[#542F3A]" />
        </div>
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#542F3A] bg-[#E9BBA7]/40 px-2.5 py-0.5 rounded-md inline-block mb-2">
          Daily Intention
        </span>
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">
          What matters most today?
        </h3>
        <p className="text-xs sm:text-sm text-[#292725]/80 max-w-md mx-auto mt-1 mb-5 font-normal">
          Choose one meaningful action. You don&apos;t have to do everything today.
        </p>
        <button
          onClick={onAddNewAction}
          type="button"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Choose my next step</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {celebrationMessage && (
        <div className="mb-4 p-3.5 rounded-2xl bg-[#542F3A] text-white text-xs sm:text-sm flex items-center gap-2.5 shadow-md animate-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-[#E9BBA7] shrink-0" />
          <span className="font-medium">{celebrationMessage}</span>
        </div>
      )}

      {/* Main Focus Card */}
      <section
        aria-labelledby="next-step-title"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-white to-[#F7F2EA] border-2 border-[#542F3A]/20 shadow-md p-6 sm:p-8 transition-all hover:border-[#542F3A]/40"
      >
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#542F3A]/5 rounded-bl-full pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#542F3A] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em]">
              What matters most today
            </span>
            {action.size === 'micro' && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E9BBA7]/40 text-[#542F3A] text-[10px] font-bold">
                Micro-step
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#54504B] bg-stone-100/80 px-3 py-1 rounded-full">
            <Calendar className="w-3.5 h-3.5 text-[#542F3A]" />
            <span className="tabular-nums">{formatDue(action.dueDate)}</span>
          </div>
        </div>

        <p className="text-xs text-[#54504B] mb-3 font-normal">
          Choose one meaningful action. You don&apos;t have to do everything today.
        </p>

        {/* Action Title */}
        <h3
          id="next-step-title"
          className="font-serif text-2xl sm:text-3xl md:text-[34px] font-bold text-[#542F3A] leading-snug tracking-tight mb-2.5"
        >
          {action.title}
        </h3>

        {/* Supported Goal Tag */}
        <div className="flex items-center gap-2 text-xs text-[#54504B] mb-6">
          <span className="font-medium text-stone-400">Supports:</span>
          <span className="font-semibold text-[#292725]">
            {action.goalTitle || matchedGoal?.title || '90-Day Anchor Priority'}
          </span>
          {matchedGoal?.category && (
            <span className="hidden sm:inline px-2 py-0.5 rounded-md bg-[#E9BBA7]/30 text-[10px] font-semibold text-[#542F3A]">
              {matchedGoal.category}
            </span>
          )}
        </div>

        {/* Primary and Secondary Actions */}
        <div className="pt-2 border-t border-stone-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Primary Action Button */}
          <button
            onClick={() => setConfirmDoneOpen(true)}
            type="button"
            className="px-6 py-3.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>Mark as Done</span>
          </button>

          {/* Secondary Actions Row */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setMoveModalOpen(true)}
              type="button"
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium text-xs tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Clock className="w-3.5 h-3.5 text-stone-500" />
              <span>Move to another day</span>
            </button>

            <button
              onClick={() => {
                setSmallerTitle(action.title.length > 25 ? action.title.substring(0, 25) + ' (Quick 10-min version)' : action.title + ' — Part 1');
                setSmallerModalOpen(true);
              }}
              type="button"
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium text-xs tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Minimize2 className="w-3.5 h-3.5 text-stone-500" />
              <span>Make it smaller</span>
            </button>

            <button
              onClick={() => setHelpModalOpen(true)}
              type="button"
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 font-medium text-xs tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <HelpCircle className="w-3.5 h-3.5 text-stone-500" />
              <span>I need help</span>
            </button>

            {/* Quick Remind Me Button */}
            <button
              onClick={() => {
                setReminderNotice(null);
                setRemindModalOpen(true);
              }}
              type="button"
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl border border-emerald-700/20 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900 font-medium text-xs tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Bell className="w-3.5 h-3.5 text-emerald-700" />
              <span>Remind me</span>
            </button>
          </div>
        </div>
      </section>

      {/* CONFIRM DONE MODAL */}
      {confirmDoneOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725]">
            <div className="w-12 h-12 rounded-2xl bg-[#542F3A]/10 text-[#542F3A] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">Confirm Completion</h4>
            <p className="text-xs sm:text-sm text-stone-600 mb-5 leading-relaxed font-normal">
              Have you finished <strong className="text-[#542F3A]">&ldquo;{action.title}&rdquo;</strong>?
              Confirming will log your completion timestamp and update your 90-day goal momentum.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDoneOpen(false)}
                className="w-1/2 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725] cursor-pointer"
              >
                Not Yet
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmDone}
                className="w-1/2 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                {submitting ? 'Updating...' : 'Yes, Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOVE TO ANOTHER DAY MODAL */}
      {moveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleRescheduleSubmit}
            className="w-full max-w-md bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#542F3A]" />
                <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">Move to Another Day</h4>
              </div>
              <button
                type="button"
                onClick={() => setMoveModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-600 mb-5 leading-relaxed font-normal">
              Continuity matters more than rigid timelines. Choose a realistic date to re-anchor this action.
            </p>

            <div className="mb-6">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                New Target Date
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMoveModalOpen(false)}
                className="w-1/2 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-1/2 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Confirm Date'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MAKE IT SMALLER MODAL */}
      {smallerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleMakeSmallerSubmit}
            className="w-full max-w-md bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Minimize2 className="w-5 h-5 text-[#542F3A]" />
                <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">Make It Smaller</h4>
              </div>
              <button
                type="button"
                onClick={() => setSmallerModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-600 mb-4 leading-relaxed font-normal">
              When an action creates resistance, make it so small you can do it in 5 to 10 minutes without friction.
            </p>

            <div className="mb-5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Manageable Micro-Action
              </label>
              <textarea
                rows={3}
                required
                value={smallerTitle}
                onChange={(e) => setSmallerTitle(e.target.value)}
                placeholder="e.g. Read only 2 pages instead of whole chapter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSmallerModalOpen(false)}
                className="w-1/2 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-1/2 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                {submitting ? 'Saving...' : 'Replace with Micro-Step'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* I NEED HELP MODAL */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleHelpSubmit}
            className="w-full max-w-md bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#542F3A]" />
                <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">Support & Assistance</h4>
              </div>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600 mb-4 leading-relaxed font-normal">
              Asking for help is a sign of intentional leadership. Record what you need or copy a message for your accountability circle.
            </p>

            <div className="mb-4">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                What support or advice do you need?
              </label>
              <textarea
                rows={3}
                value={helpNote}
                onChange={(e) => setHelpNote(e.target.value)}
                placeholder="Describe where you feel stuck or what feedback would unlock this action"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              <button
                type="button"
                onClick={copyPartnerText}
                className="py-2.5 px-3 rounded-xl border border-dashed border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {partnerMessageCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C96B4B]" />
                    <span className="text-[#C96B4B] font-bold">Copied Note!</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-stone-500" />
                    <span>Copy Note</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareHelpViaWhatsApp}
                className="py-2.5 px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                <span>Share via WhatsApp</span>
              </button>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="w-1/2 py-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-1/2 py-3 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                {submitting ? 'Saving...' : 'Save Private Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QUICK REMIND ME MODAL */}
      {remindModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-7 text-[#292725] animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#542F3A]/10 text-[#542F3A] flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif text-xl font-bold text-[#542F3A]">Step Reminders</h4>
                  <p className="text-xs text-stone-500">Nudge yourself via WhatsApp or Email.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRemindModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-white border border-stone-200/90 mb-4 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                Active Step
              </span>
              <p className="font-semibold text-stone-900 mt-0.5">{action.title}</p>
              <span className="text-stone-500 text-[11px]">Due: {formatDue(action.dueDate)}</span>
            </div>

            {reminderNotice && (
              <div
                className={`p-3 rounded-xl text-xs mb-4 flex flex-col gap-1 ${
                  reminderNotice.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  {reminderNotice.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <HelpCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{reminderNotice.text}</span>
                </div>
                {reminderNotice.waUrl && (
                  <a
                    href={reminderNotice.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-emerald-800 underline ml-6"
                  >
                    <span>Click here to open WhatsApp</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            <div className="space-y-3 mb-5">
              {/* WhatsApp Option */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  <span className="text-xs font-bold text-stone-900">WhatsApp Reminder</span>
                </div>
                <input
                  type="tel"
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  placeholder="e.g. +254 722 161 957"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/30 focus:border-[#C96B4B]"
                />
                <button
                  type="button"
                  onClick={handleQuickWhatsAppReminder}
                  disabled={sendingReminder === 'whatsapp'}
                  className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
                >
                  {sendingReminder === 'whatsapp' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Opening...</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Send to WhatsApp</span>
                    </>
                  )}
                </button>
              </div>

              {/* Email Option */}
              <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#542F3A]" />
                  <span className="text-xs font-bold text-stone-900">Email Reminder</span>
                </div>
                <p className="text-xs text-stone-600">
                  Sends directly to your registered address: <strong>{profile?.email || 'Your account email'}</strong>
                </p>
                <button
                  type="button"
                  onClick={handleQuickEmailReminder}
                  disabled={sendingReminder === 'email' || !profile?.email}
                  className="w-full py-2.5 rounded-xl bg-[#542F3A] hover:bg-[#3D222A] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
                >
                  {sendingReminder === 'email' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Email Me This Step</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRemindModalOpen(false)}
              className="w-full py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-[#292725]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
