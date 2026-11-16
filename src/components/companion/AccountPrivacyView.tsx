import React, { useState, useEffect } from 'react';
import { UserProfileData, ArticleSubmission } from '../../types/companion';
import { getMemberSubmissions } from '../../services/articleService';
import { MemberSubmissionModal } from '../MemberSubmissionModal';
import { savePendingTransactionToFirestore } from '../../services/registrationService';
import {
  Bell,
  Shield,
  Download,
  Trash2,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Save,
  Sparkles,
  Info,
  Mail,
  MessageSquare,
  Send,
  Loader2,
  ExternalLink,
  Smartphone,
  X,
  FileText,
  Plus,
  Edit3,
} from 'lucide-react';
import {
  sendEmailReminder,
  sendWhatsAppReminder,
} from '../../services/companionService';

interface AccountPrivacyViewProps {
  profile: UserProfileData;
  onUpdateProfile: (updated: UserProfileData) => Promise<void>;
  onExportData: () => void;
  onWipeData: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const AccountPrivacyView: React.FC<AccountPrivacyViewProps> = ({
  profile,
  onUpdateProfile,
  onExportData,
  onWipeData,
  onSignOut,
}) => {
  // Reminders State
  const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const [selectedDays, setSelectedDays] = useState<string[]>(
    profile.reminderDays || ['Mon', 'Wed', 'Fri']
  );
  const [reminderTime, setReminderTime] = useState(profile.reminderTime || '08:30');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekly'>(
    profile.reminderFrequency || 'weekdays'
  );
  const [emailReminders, setEmailReminders] = useState(profile.emailReminders ?? true);
  const [whatsappReminders, setWhatsappReminders] = useState(profile.whatsappReminders ?? false);
  const [whatsappPhone, setWhatsappPhone] = useState(profile.whatsappPhone || '');

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmWipeOpen, setConfirmWipeOpen] = useState(false);

  // Member Submissions State
  const [userSubmissions, setUserSubmissions] = useState<ArticleSubmission[]>([]);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [activeEditingSub, setActiveEditingSub] = useState<ArticleSubmission | null>(null);

  useEffect(() => {
    if (profile.userId) {
      getMemberSubmissions(profile.userId).then((subs) => {
        setUserSubmissions(subs);
      }).catch(() => {});
    }
  }, [profile.userId]);

  // Live Test Dispatch States
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [emailTestStatus, setEmailTestStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [sendingTestWhatsApp, setSendingTestWhatsApp] = useState(false);
  const [whatsAppTestStatus, setWhatsAppTestStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    waUrl?: string;
  } | null>(null);

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated: UserProfileData = {
        ...profile,
        reminderDays: selectedDays,
        reminderTime,
        reminderFrequency: frequency,
        emailReminders,
        whatsappReminders,
        whatsappPhone,
        updatedAt: new Date().toISOString(),
      };
      await onUpdateProfile(updated);
      setNotice('Notification and reminder preferences saved to your profile.');
      setTimeout(() => setNotice(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  // Profile Details State
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [interests, setInterests] = useState<string[]>(
    profile.interests || ['Growth Sprints', 'Financial Margin']
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [mpesaRef, setMpesaRef] = useState('');
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [upgradeSuccessTx, setUpgradeSuccessTx] = useState<string | null>(null);

  const availableInterests = [
    'Growth Sprints',
    'Venture Building & Startups',
    'Executive Leadership',
    'Somatic Vitality & Sleep',
    'Financial Margin & Stewardship',
    'Creative Margin & Rest',
  ];

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((i) => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleSaveProfileDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated: UserProfileData = {
        ...profile,
        displayName: displayName.trim(),
        bio: bio.trim(),
        interests,
        updatedAt: new Date().toISOString(),
      };
      await onUpdateProfile(updated);
      setNotice('Profile details and interests updated.');
      setTimeout(() => setNotice(null), 3500);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitAnnualUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpgradeError(null);
    const cleanRef = mpesaRef.trim().toUpperCase();
    if (cleanRef.length < 5) {
      setUpgradeError('Please enter your M-Pesa confirmation code (minimum 5 characters).');
      return;
    }

    setUpgrading(true);
    try {
      const res = await fetch('/api/membership/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: profile.email,
          name: profile.displayName || displayName,
          phone: whatsappPhone || profile.whatsappPhone || '',
          mpesaReference: cleanRef,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setUpgradeError(data?.error || 'Could not submit payment reference right now. Please try again.');
        return;
      }
      if (!data.firestorePersisted && data.transaction) {
        await savePendingTransactionToFirestore(data.transaction);
      }

      const updated: UserProfileData = {
        ...profile,
        membershipStatus: 'pending_payment',
        communityAccessActive: true,
        pendingPaymentRef: cleanRef,
        updatedAt: new Date().toISOString(),
      };
      await onUpdateProfile(updated);
      setUpgradeSuccessTx(data.transaction?.txId || cleanRef);
      setMpesaRef('');
      setUpgradeModalOpen(false);
      setNotice(
        `M-Pesa reference ${cleanRef} submitted for verification. Your Free Community Access remains active while our team confirms payment.`
      );
      setTimeout(() => setNotice(null), 6000);
    } catch {
      setUpgradeError('Network error submitting your M-Pesa reference. Please try again.');
    } finally {
      setUpgrading(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTestEmail(true);
    setEmailTestStatus(null);
    try {
      const result = await sendEmailReminder({
        toEmail: profile.email,
        displayName: profile.displayName || 'Participant',
        actionTitle: 'Review 90-day focus priorities & next steps',
        dueDate: 'Today at ' + reminderTime,
        goalTitle: 'Personal Growth & Alignment',
        category: 'Focus Priority',
        isTest: true,
      });

      if (result.success) {
        setEmailTestStatus({
          type: 'success',
          message: `Test email reminder dispatched to ${profile.email}! Please check your inbox or spam folder.`,
        });
      } else {
        setEmailTestStatus({
          type: 'error',
          message: result.error || 'Failed to dispatch email reminder. Please check server settings.',
        });
      }
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleSendTestWhatsApp = async () => {
    if (!whatsappPhone.trim()) {
      setWhatsAppTestStatus({
        type: 'error',
        message: 'Please provide a valid phone number (e.g. +254 708 649 608) before testing WhatsApp.',
      });
      return;
    }

    setSendingTestWhatsApp(true);
    setWhatsAppTestStatus(null);
    try {
      const result = await sendWhatsAppReminder({
        phone: whatsappPhone,
        displayName: profile.displayName || 'Friend',
        messageType: 'test',
      });

      if (result.success && result.waUrl) {
        // Open WhatsApp web / mobile app
        window.open(result.waUrl, '_blank', 'noopener,noreferrer');
        setWhatsAppTestStatus({
          type: 'success',
          message: 'WhatsApp notification prepared! If the chat did not open automatically, click the link below.',
          waUrl: result.waUrl,
        });
      } else {
        setWhatsAppTestStatus({
          type: 'error',
          message: result.error || 'Failed to prepare WhatsApp reminder link.',
        });
      }
    } finally {
      setSendingTestWhatsApp(false);
    }
  };

  const effectiveStatus =
    profile.membershipStatus ||
    (profile.enrolmentStatus === 'ENROLLED_INDIVIDUAL' || profile.enrolmentStatus === 'ENROLLED_TEAM'
      ? 'annual_member'
      : 'community_participant');
  const isAnnualActive = effectiveStatus === 'annual_member';
  const isPending = effectiveStatus === 'pending_payment';
  const isExpired = effectiveStatus === 'membership_expired';
  const remainingResets = profile.entitlements?.thirtyDayResetRemaining ?? (isAnnualActive ? 1 : 0);

  const statusBadgeLabel = isAnnualActive
    ? 'Annual Member'
    : isPending
    ? 'Payment Verification Pending'
    : isExpired
    ? 'Membership Expired'
    : 'Free Community Access';

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-[#542F3A]">
            Account & Security
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#542F3A]">
            Notifications, Reminders &amp; Privacy
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-normal mt-0.5">
            Manage your daily rhythm, active WhatsApp and Email notifications, and personal data.
          </p>
        </div>

        <button
          onClick={onSignOut}
          type="button"
          className="self-start sm:self-auto px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-stone-500" />
          <span>Sign Out</span>
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-[#542F3A] text-white text-xs sm:text-sm flex items-center gap-2 shadow-md">
          <Sparkles className="w-4 h-4 text-[#E9BBA7]" />
          <span>{notice}</span>
        </div>
      )}

      {/* Membership Status & Voluntary Upgrade Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-stone-200/90 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-stone-100">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#542F3A] bg-[#E9BBA7]/30 border border-[#E9BBA7]/60 px-2.5 py-0.5 rounded-md">
                    {statusBadgeLabel}
                  </span>
                  <span className="text-xs text-stone-500">
                    • Community Access: Active
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-[#542F3A] mt-1">
                  {isAnnualActive
                    ? 'The Reset Annual Membership (KES 1,000/year)'
                    : isPending
                    ? 'Annual Membership Upgrade Pending Verification'
                    : isExpired
                    ? 'Annual Membership Expired — Free Community Access Active'
                    : 'Free Community Access — Introductory MyReset'}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                  {isAnnualActive
                    ? 'Official Annual Member status active. Includes 1 annual participation entitlement in The 30-Day Reset, full MyReset member benefits, selected member conversations, and eligible specialist workshop discounts.'
                    : isPending
                    ? `We received M-Pesa reference ${profile.pendingPaymentRef || upgradeSuccessTx || 'on file'}. Our team verifies M-Pesa Paybill payments before activating Annual Member status—your Free Community Access stays active throughout.`
                    : isExpired
                    ? 'Your previous Annual Membership term has elapsed. You retain uninterrupted Free Community Access and can renew Annual Membership (KES 1,000/year) whenever ready.'
                    : 'You are experiencing The Reset for free—no payment required. Upgrade voluntarily to KES 1,000/year Annual Membership for official status, 1 annual participation in The 30-Day Reset, and full member benefits.'}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[11px] font-medium text-[#54504B]">
                  <span>
                    30-Day Reset Entitlements: <strong className="text-[#542F3A]">{remainingResets} remaining</strong>
                  </span>
                  {profile.membershipStartDate && (
                    <span>
                      Start: <strong className="text-[#542F3A]">{new Date(profile.membershipStartDate).toLocaleDateString('en-GB')}</strong>
                    </span>
                  )}
                  {profile.membershipExpiryDate && (
                    <span>
                      Expiry: <strong className="text-[#542F3A]">{new Date(profile.membershipExpiryDate).toLocaleDateString('en-GB')}</strong>
                    </span>
                  )}
                </div>
              </div>

              {!isAnnualActive && (
                <button
                  onClick={() => {
                    setUpgradeError(null);
                    setUpgradeModalOpen(true);
                  }}
                  type="button"
                  className="px-5 py-2.5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer shrink-0 flex items-center gap-2 transition-colors self-start sm:self-center"
                >
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>
                    {isExpired
                      ? 'Renew Annual Membership — KES 1,000/year'
                      : isPending
                      ? 'Update Payment Ref'
                      : 'Become an Annual Member — KES 1,000/year'}
                  </span>
                </button>
              )}
            </div>

        {/* Profile Bio & Interests Form */}
        <form onSubmit={handleSaveProfileDetails} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="How you appear to community members"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Account Email
              </label>
              <input
                type="text"
                disabled
                value={profile.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-500 text-xs sm:text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Short Bio / What are you working through?
            </label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Founder scaling venture architecture and reclaiming sleep rhythm."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-2">
              Growth Areas &amp; Community Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {availableInterests.map((interest) => {
                const isSelected = interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#542F3A] text-white shadow-2xs'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#E9BBA7]" />}
                    <span>{interest}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-2xs cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-3.5 h-3.5 text-white" />
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* VOLUNTARY ANNUAL MEMBERSHIP UPGRADE MODAL */}
      {upgradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#F7F2EA] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#292725]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-[#542F3A] text-white">
                  <Sparkles className="w-5 h-5 text-[#E9BBA7]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#C96B4B] block">
                    Voluntary Upgrade
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#542F3A]">
                    Become an Annual Member
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUpgradeModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
                aria-label="Close upgrade modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-stone-600 mb-4 leading-relaxed">
              Annual Membership is <strong className="text-[#542F3A]">KES 1,000 / year</strong> and includes 1 participation entitlement in The 30-Day Reset, full MyReset member benefits, selected member sessions, and eligible workshop discounts. Your Free Community Access stays active regardless.
            </p>

            {/* Honest Manual M-Pesa Paybill Instructions */}
            <div className="p-4 rounded-2xl bg-[#542F3A] text-[#F7F2EA] mb-5 space-y-2 border border-[#3E212A]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#E9BBA7]">
                M-Pesa Paybill Instructions
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                <div className="p-2.5 rounded-xl bg-[#3E212A]">
                  <span className="text-[10px] text-[#E9BBA7] block">Paybill</span>
                  <span className="font-mono font-bold text-white">542542</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#3E212A] col-span-2">
                  <span className="text-[10px] text-[#E9BBA7] block">Account Number</span>
                  <span className="font-mono font-bold text-white">02407742106150</span>
                </div>
              </div>
              <p className="text-[11px] text-[#F7F2EA]/80">
                Amount: <strong className="text-white">KES 1,000</strong>. Enter your M-Pesa confirmation code below so our team can verify and activate your Annual Member status.
              </p>
            </div>

            {upgradeError && (
              <div className="mb-4 p-3 rounded-xl bg-[#FAEDE7] border border-[#C96B4B]/40 text-[#542F3A] text-xs font-medium">
                {upgradeError}
              </div>
            )}

            <form onSubmit={handleSubmitAnnualUpgrade} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-700 mb-1.5">
                  M-Pesa Confirmation Code
                </label>
                <input
                  type="text"
                  required
                  value={mpesaRef}
                  onChange={(e) => setMpesaRef(e.target.value)}
                  placeholder="e.g. UA83KX92PQ"
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm font-mono uppercase focus:outline-hidden focus:border-[#C96B4B]"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={upgrading}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {upgrading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Code...</span>
                    </>
                  ) : (
                    <span>Submit M-Pesa Code for Verification</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setUpgradeModalOpen(false)}
                  className="py-3 px-4 rounded-xl border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
                >
                  Continue Free for Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reminders & Notifications Configuration */}
      <form onSubmit={handleSavePreferences} className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-6">
        <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#542F3A]/10 text-[#542F3A] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#542F3A]">Reminder Preferences</h3>
              <p className="text-xs text-stone-500">Choose when and how The Reset reaches you with gentle nudges.</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#E9BBA7]/30 border border-[#E9BBA7]/60 text-[#542F3A] text-[10px] font-bold uppercase tracking-wider">
            Active
          </span>
        </div>

        {/* Days Selection */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-2">
            Reminder Days
          </label>
          <div className="flex flex-wrap gap-2">
            {allDays.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={`w-11 h-10 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedDays.includes(d)
                    ? 'bg-[#542F3A] text-white shadow-2xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Time & Frequency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Preferred Time of Day
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm font-mono focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Cadence Rhythm
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs sm:text-sm focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
            >
              <option value="daily">Daily rhythm (Selected days)</option>
              <option value="weekdays">Weekdays only (Mon-Fri)</option>
              <option value="weekly">Weekly review summary only (Sundays)</option>
            </select>
          </div>
        </div>

        {/* Notification Channels */}
        <div className="pt-4 border-t border-stone-100 space-y-5">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-stone-600">
            Delivery Channels
          </span>

          {/* Email Notification Channel Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailReminders}
                  onChange={(e) => setEmailReminders(e.target.checked)}
                  className="w-4 h-4 rounded text-[#C96B4B] focus:ring-[#C96B4B] mt-0.5"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#542F3A]" />
                    <span className="text-xs sm:text-sm font-bold text-stone-900">
                      Email Notifications
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Dispatches your active Next Step and weekly check-ins to <strong>{profile.email}</strong>.
                  </p>
                </div>
              </label>

              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTestEmail || !emailReminders}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#542F3A]/20 bg-white hover:bg-stone-50 text-[#542F3A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs transition-all"
              >
                {sendingTestEmail ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Test Email</span>
                  </>
                )}
              </button>
            </div>

            {emailTestStatus && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  emailTestStatus.type === 'success'
                    ? 'bg-[#FAEDE7] border border-[#E9BBA7] text-[#542F3A]'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                {emailTestStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{emailTestStatus.message}</span>
              </div>
            )}
          </div>

          {/* WhatsApp Notification Channel Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatsappReminders}
                  onChange={(e) => setWhatsappReminders(e.target.checked)}
                  className="w-4 h-4 rounded text-[#C96B4B] focus:ring-[#C96B4B] mt-0.5"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#C96B4B]" />
                    <span className="text-xs sm:text-sm font-bold text-stone-900">
                      WhatsApp Notifications
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Receive your next action prompt and peer accountability links directly on WhatsApp.
                  </p>
                </div>
              </label>

              <button
                type="button"
                onClick={handleSendTestWhatsApp}
                disabled={sendingTestWhatsApp || !whatsappReminders}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#C96B4B]/30 bg-white hover:bg-[#FAEDE7] text-[#542F3A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs transition-all"
              >
                {sendingTestWhatsApp ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Preparing...</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-3.5 h-3.5 text-[#C96B4B]" />
                    <span>Test WhatsApp</span>
                  </>
                )}
              </button>
            </div>

            {whatsappReminders && (
              <div className="pl-0 sm:pl-7 pt-2">
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  WhatsApp Mobile Number (with country code)
                </label>
                <input
                  type="tel"
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  placeholder="e.g. +254 708 649 608"
                  className="w-full sm:w-80 px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm font-mono focus:border-[#C96B4B] focus:ring-1 focus:ring-[#C96B4B] outline-hidden"
                />
                <span className="block text-[10px] text-stone-500 mt-1">
                  Supports Kenyan numbers (07xx / 254xx) and all international phone formats.
                </span>
              </div>
            )}

            {whatsAppTestStatus && (
              <div
                className={`p-3 rounded-xl text-xs flex flex-col gap-1.5 ${
                  whatsAppTestStatus.type === 'success'
                    ? 'bg-[#FAEDE7] border border-[#E9BBA7] text-[#542F3A]'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  {whatsAppTestStatus.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{whatsAppTestStatus.message}</span>
                </div>
                {whatsAppTestStatus.waUrl && (
                  <a
                    href={whatsAppTestStatus.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#542F3A] underline ml-6"
                  >
                    <span>Click here to open WhatsApp test chat</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <button
            type="submit"
            disabled={saving}
            className="py-3 px-6 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4 text-white" />
            <span>{saving ? 'Saving...' : 'Save All Preferences'}</span>
          </button>

          <span className="text-[11px] text-stone-500">
            Last saved: {new Date(profile.updatedAt || profile.createdAt).toLocaleDateString()}
          </span>
        </div>
      </form>

      {/* Data Export & Account Wipe Controls */}
      {/* Member Article Contributions & Submissions */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#542F3A]/10 text-[#542F3A] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#542F3A]">My Article Contributions</h3>
              <p className="text-xs text-stone-500">
                Share practical frameworks, reflections, and insights with The Reset community.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveEditingSub(null);
              setSubmissionModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#C96B4B] hover:bg-[#B05537] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>Write New Article</span>
          </button>
        </div>

        {userSubmissions.length === 0 ? (
          <div className="p-8 text-center bg-stone-50/60 rounded-2xl border border-stone-200/80">
            <p className="text-xs font-semibold text-stone-700">No article contributions yet</p>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              Have an observation, framework, or lesson that helped you reset? Submit an article for editorial review.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {userSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="p-4 rounded-2xl border border-stone-200/90 hover:border-stone-300 transition-colors bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="font-semibold text-[#542F3A]">{sub.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">
                      {new Date(sub.updatedAt || sub.createdAt).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-stone-900">{sub.title}</h4>
                  <p className="text-xs text-stone-500 line-clamp-1">{sub.summary}</p>
                  {sub.reviewerNotes && sub.status === 'changes_requested' && (
                    <div className="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60 mt-1">
                      <span className="font-bold">Editor Feedback: </span>
                      <span>{sub.reviewerNotes}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      sub.status === 'approved'
                        ? 'bg-[#FAEDE7] text-[#542F3A] border border-[#E9BBA7]'
                        : sub.status === 'changes_requested'
                        ? 'bg-amber-100 text-amber-800'
                        : sub.status === 'rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {sub.status.replace('_', ' ')}
                  </span>

                  {(sub.status === 'draft' || sub.status === 'changes_requested') && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveEditingSub(sub);
                        setSubmissionModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-stone-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 text-[#542F3A]" />
                      <span>{sub.status === 'changes_requested' ? 'Revise' : 'Edit'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Data Ownership & Export */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/90 shadow-2xs space-y-5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#542F3A]" />
          <h3 className="font-serif text-xl font-bold text-[#542F3A]">Data Ownership & Export</h3>
        </div>

        <p className="text-xs text-stone-600 font-normal leading-relaxed">
          You maintain full ownership of all personal goals, weekly reviews, actions, and well-being templates. You can export a full JSON archive or permanently wipe your records at any time.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={onExportData}
            type="button"
            className="px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-700 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#542F3A]" />
            <span>Download All Data (JSON)</span>
          </button>

          <button
            onClick={() => setConfirmWipeOpen(true)}
            type="button"
            className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold uppercase tracking-wider text-red-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
            <span>Delete All Personal Data</span>
          </button>
        </div>
      </div>

      {/* CONFIRM WIPE MODAL */}
      {confirmWipeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF8F5] rounded-3xl border border-stone-200 shadow-2xl p-6 sm:p-8 text-[#151817]">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-2xl font-bold mb-2">Delete All Data?</h4>
            <p className="text-xs text-stone-600 mb-6 leading-relaxed font-normal">
              This action is permanent and cannot be undone. All your personal goals, daily actions, weekly reviews, and financial/health templates will be purged from the database and local device.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmWipeOpen(false)}
                className="w-1/2 py-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onWipeData();
                  setConfirmWipeOpen(false);
                }}
                className="w-1/2 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider shadow-md cursor-pointer"
              >
                Yes, Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Member Submission Modal */}
      {submissionModalOpen && (
        <MemberSubmissionModal
          submission={activeEditingSub}
          userId={profile.userId}
          userName={profile.displayName || 'Member'}
          userEmail={profile.email}
          onClose={() => {
            setSubmissionModalOpen(false);
            setActiveEditingSub(null);
          }}
          onSaved={(saved) => {
            setUserSubmissions((prev) => {
              const exists = prev.some((s) => s.id === saved.id);
              return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...prev];
            });
            setNotice(`Article "${saved.title}" submitted successfully.`);
            setTimeout(() => setNotice(null), 3500);
          }}
        />
      )}
    </div>
  );
};
