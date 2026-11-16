import React, { useState } from 'react';
import {
  CheckCircle,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RefreshCw,
  Mail,
  Send,
  Compass,
  BookOpen,
  Users,
  ArrowRight,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { sendWelcomeEmail } from '../services/gmail';
import { getCachedAccessToken } from '../services/firebaseAuth';
import { saveRegistrationToFirestore } from '../services/registrationService';

interface RegistrationFormProps {
  onNavigatePage?: (path: string) => void;
}

interface SubmittedData {
  name: string;
  email: string;
  phone: string;
  interestArea?: string;
  timestamp: string;
  emailDispatched?: boolean;
  alreadyRegistered?: boolean;
}

const INTEREST_OPTIONS = [
  { value: '', label: 'Optional — Select an area of focus' },
  { value: 'GROW — Personal & Practical Growth', label: 'GROW — Personal & Practical Growth' },
  { value: 'DISCOVER — Identity & Purpose', label: 'DISCOVER — Identity & Purpose' },
  { value: 'CONNECT — Relationships & Community', label: 'CONNECT — Relationships & Community' },
  { value: 'MOVE — Intentional Action', label: 'MOVE — Intentional Action' },
  { value: 'The 30-Day Reset', label: 'The 30-Day Reset Programme' },
  { value: 'Financial Well-Being & Habits', label: 'Financial Well-Being & Habits' },
];

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onNavigatePage }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interestArea, setInterestArea] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [submittedData, setSubmittedData] = useState<SubmittedData | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const navigateTo = (path: string) => {
    if (onNavigatePage) {
      onNavigatePage(path);
    } else if (typeof window !== 'undefined') {
      const [cleanPath, hashPart] = path.split('#');
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      if (hashPart) {
        setTimeout(() => {
          document.getElementById(hashPart)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      void cleanPath;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!trimmedPhone || trimmedPhone.length < 8) {
      setErrorMsg('Please enter a valid WhatsApp or mobile number (e.g. 0708... or +254...).');
      return;
    }
    if (!consentAccepted) {
      setErrorMsg('Please accept the community communication consent to continue.');
      return;
    }

    setIsSubmitting(true);

    const submission: SubmittedData = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      interestArea,
      timestamp: new Date().toISOString(),
    };

    let sent = false;
    let alreadyRegistered = false;
    let registrationId = `reg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    let firestorePersisted = false;
    const clientToken = getCachedAccessToken();

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          interestArea,
          consentAccepted,
          token: clientToken,
        }),
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data) {
        if (data.registrationId) {
          registrationId = data.registrationId;
        }
        if (data.firestorePersisted) {
          firestorePersisted = true;
        }
        if (data.emailSent) {
          sent = true;
          setEmailSent(true);
        }
        if (data.alreadyRegistered) {
          alreadyRegistered = true;
        }
      }
    } catch (err) {
      console.warn('Server registration notice:', err);
    }

    if (!firestorePersisted) {
      const savedCloud = await saveRegistrationToFirestore({
        id: registrationId,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        interestArea,
        status: 'community_participant',
        emailDispatched: sent,
        source: 'web_form_client',
      });
      if (savedCloud) {
        firestorePersisted = true;
      }
    }

    if (!sent && clientToken) {
      try {
        const directResult = await sendWelcomeEmail({
          toEmail: trimmedEmail,
          toName: trimmedName,
          whatsAppNumber: '+254 708 649 608',
        });
        if (directResult.success) {
          sent = true;
          setEmailSent(true);
        }
      } catch (directErr) {
        console.warn('Direct client email send notice:', directErr);
      }
    }

    const submissionWithStatus: SubmittedData = {
      ...submission,
      emailDispatched: sent,
      alreadyRegistered,
    };

    try {
      const existing = JSON.parse(localStorage.getItem('the_reset_registrations') || '[]');
      const normalized = trimmedEmail.toLowerCase();
      const idx = Array.isArray(existing)
        ? existing.findIndex((r: any) => String(r.email || '').trim().toLowerCase() === normalized)
        : -1;
      if (idx >= 0) {
        existing[idx] = { ...existing[idx], ...submissionWithStatus };
        localStorage.setItem('the_reset_registrations', JSON.stringify(existing));
      } else {
        existing.push({ ...submissionWithStatus, status: 'community_participant' });
        localStorage.setItem('the_reset_registrations', JSON.stringify(existing));
      }
      localStorage.setItem('the_reset_last_email', trimmedEmail);
    } catch {}

    setSubmittedData(submissionWithStatus);
    setIsSubmitting(false);
  };

  const handleResendEmail = async () => {
    if (!submittedData) return;
    setIsResendingEmail(true);
    setResendStatus(null);

    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': 'thereset77!',
        },
        body: JSON.stringify({
          toEmail: submittedData.email,
          toName: submittedData.name,
          type: 'free_welcome',
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setEmailSent(true);
        setResendStatus('Welcome email sent! Please check your inbox and spam folder.');
      } else {
        setResendStatus(
          data?.error || 'Email dispatch failed. You can still explore all community spaces below.'
        );
      }
    } catch (err: any) {
      setResendStatus(err?.message || 'Network notice while requesting email resend.');
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleResetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setInterestArea('');
    setConsentAccepted(true);
    setSubmittedData(null);
    setEmailSent(false);
    setErrorMsg(null);
    setResendStatus(null);
  };

  const waSupportHref = submittedData
    ? `https://wa.me/254708649608?text=${encodeURIComponent(
        `Hi The Reset team! I just joined the free community (${submittedData.name} — ${submittedData.email}) and have a quick question.`
      )}`
    : `https://wa.me/254708649608?text=${encodeURIComponent(
        `Hi The Reset team! I have a question about joining the community.`
      )}`;

  return (
    <section
      id="register"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] border-t border-[#E2D9C8] scroll-mt-20"
    >
      <div className="max-w-2xl mx-auto">
        {!submittedData ? (
          <div className="bg-white rounded-3xl border border-[#E2D9C8] p-6 sm:p-10 shadow-sm transition-all duration-200">
            <div className="text-center mb-8">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C96B4B] mb-2 block font-display">
                Free Community Access · No Payment Required
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A] tracking-tight">
                Join The Reset
              </h2>
              <p className="text-[#54504B] text-sm mt-2 leading-relaxed max-w-md mx-auto">
                Begin with free community access—experience our four pillars, open conversations, and MyReset before deciding whether annual membership is right for you.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-xl bg-[#FAEDE7] border border-[#C96B4B]/40 text-[#542F3A] text-sm flex items-start gap-3"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C96B4B]" aria-hidden="true" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
              <div>
                <label
                  htmlFor="full-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                >
                  Full Name <span className="text-[#C96B4B]" aria-hidden="true">*</span>
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  placeholder="e.g. Wanjiru Kamau"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white focus:outline-none focus:border-[#C96B4B] focus:ring-2 focus:ring-[#C96B4B]/15 text-[#292725] placeholder-[#A8A39C] text-sm transition-colors duration-150 min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                >
                  Email Address <span className="text-[#C96B4B]" aria-hidden="true">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="e.g. wanjiru@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white focus:outline-none focus:border-[#C96B4B] focus:ring-2 focus:ring-[#C96B4B]/15 text-[#292725] placeholder-[#A8A39C] text-sm transition-colors duration-150 min-h-[46px]"
                />
                <p className="text-[11px] text-[#54504B] mt-1.5">
                  Used for your welcome orientation, open conversation invites, and connecting to MyReset.
                </p>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                >
                  Phone / WhatsApp Number <span className="text-[#C96B4B]" aria-hidden="true">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="e.g. +254 708 649 608 or 0708 649 608"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white focus:outline-none focus:border-[#C96B4B] focus:ring-2 focus:ring-[#C96B4B]/15 text-[#292725] placeholder-[#A8A39C] text-sm transition-colors duration-150 min-h-[46px]"
                />
              </div>

              <div>
                <label
                  htmlFor="interest-area"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                >
                  Area of Interest <span className="text-[#7A756F] font-normal">(Optional)</span>
                </label>
                <select
                  id="interest-area"
                  value={interestArea}
                  onChange={(e) => setInterestArea(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white focus:outline-none focus:border-[#C96B4B] focus:ring-2 focus:ring-[#C96B4B]/15 text-[#292725] text-sm transition-colors duration-150 min-h-[46px]"
                >
                  {INTEREST_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F2EA] border border-[#E2D9C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#D8B985] text-[#C96B4B] focus:ring-[#C96B4B] shrink-0"
                />
                <span className="text-xs text-[#54504B] leading-relaxed">
                  I consent to receive community updates and agree to The Reset processing my registration information in line with community privacy principles.
                </span>
              </label>

              <div className="pt-2 text-xs text-[#54504B] flex items-center justify-between border-t border-[#E2D9C8]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                  <span>No payment required to join</span>
                </span>
                <span className="text-[#7A756F] text-[11px]">Optional upgrade anytime</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 sm:py-4 px-6 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-60 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#C96B4B] focus-visible:ring-offset-2 min-h-[48px] cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Joining The Reset...</span>
                  </>
                ) : (
                  <span>Join The Reset — It&apos;s Free</span>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E2D9C8] p-6 sm:p-10 shadow-md transition-all duration-200 space-y-6">
            {/* Exact Required Confirmation Message */}
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-[#E9BBA7]/25 text-[#542F3A] border border-[#E9BBA7] mx-auto flex items-center justify-center mb-3">
                <CheckCircle className="w-6 h-6 stroke-[2.2] text-[#C96B4B]" aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C96B4B] mb-1.5 font-display">
                {submittedData.alreadyRegistered
                  ? 'Welcome Back to The Reset'
                  : 'Free Community Access Confirmed'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A] mb-3">
                Welcome to The Reset.
              </h2>
              <p className="text-sm sm:text-base text-[#292725] leading-relaxed max-w-lg mx-auto">
                You&apos;ve just taken the first step into a community built around growth, discovery, connection and intentional action.
              </p>
              <p className="text-xs sm:text-sm text-[#54504B] mt-2 leading-relaxed max-w-lg mx-auto">
                Take your time to explore. There&apos;s no payment required to begin experiencing The Reset.
              </p>
              {submittedData.alreadyRegistered && (
                <p className="mt-3 text-xs font-medium text-[#542F3A] bg-[#FAEDE7] border border-[#E9BBA7] px-4 py-2 rounded-xl inline-block">
                  Your existing profile for <strong>{submittedData.email}</strong> was updated—no duplicate account was created.
                </p>
              )}
            </div>

            {/* Welcome Email Status */}
            <div className="p-4 rounded-2xl border text-xs leading-relaxed bg-[#F7F2EA] border-[#E2D9C8]">
              <div className="flex items-start gap-3">
                {emailSent ? (
                  <CheckCircle className="w-4 h-4 text-[#C96B4B] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Mail className="w-4 h-4 text-[#542F3A] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="flex-1">
                  <p className="font-semibold text-[#542F3A] text-sm">
                    {emailSent ? 'Welcome Email Sent' : 'Orientation Details Ready'}
                  </p>
                  <p className="text-[#54504B] mt-0.5">
                    {emailSent ? (
                      <>
                        Your orientation welcome email has been dispatched to{' '}
                        <strong>{submittedData.email}</strong>.
                      </>
                    ) : (
                      <>
                        Your registration is active for <strong>{submittedData.email}</strong>. You can explore immediately below or resend your welcome email.
                      </>
                    )}
                  </p>

                  {resendStatus && (
                    <p className="mt-2 text-[11px] font-medium text-[#542F3A] bg-[#FAEDE7] p-2.5 rounded-lg border border-[#E9BBA7]">
                      {resendStatus}
                    </p>
                  )}

                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={isResendingEmail}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider rounded-lg bg-white border border-[#E2D9C8] hover:border-[#C96B4B] text-[#542F3A] disabled:opacity-50 transition-colors duration-150 min-h-[36px] cursor-pointer"
                    >
                      {isResendingEmail ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          <span>Resending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>Resend Welcome Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Stage Experience-First Onboarding Journey */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2D9C8] pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#542F3A] font-display">
                  Your 4-Stage Orientation Journey
                </span>
                <span className="text-[11px] font-medium text-[#7A756F]">
                  Explore at your own pace
                </span>
              </div>

              {/* Stage 01: Welcome + WhatsApp Channel */}
              <div className="p-5 rounded-2xl bg-[#542F3A] text-white border border-[#3E212A] shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E9BBA7]">
                    01 · Welcome &amp; Four Pillars
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D8B985]">
                    GROW · DISCOVER · CONNECT · MOVE
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#F7F2EA]/90 leading-relaxed">
                  Join our official WhatsApp Channel for weekly reflections, open conversation alerts, and community updates without noisy group clutter.
                </p>
                <a
                  href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all min-h-[44px]"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" aria-hidden="true" />
                  <span>Follow The Reset WhatsApp Channel</span>
                </a>
              </div>

              {/* Stage 02: Discover */}
              <div className="p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C96B4B] block">
                  02 · Discover Conversations &amp; Programmes
                </span>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  Explore our ongoing Identity conversation series (<em>The Ship of Theseus</em>) and see how structured cohorts support ongoing development.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigateTo('/conversations')}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAEDE7] border border-[#E2D9C8] text-[#542F3A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                    <span>Explore Conversations</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('/programmes')}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAEDE7] border border-[#E2D9C8] text-[#542F3A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                    <span>Explore Our Programmes</span>
                  </button>
                </div>
              </div>

              {/* Stage 03: Experience */}
              <div className="p-5 rounded-2xl bg-[#F7F2EA] border border-[#E2D9C8] space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C96B4B] block">
                  03 · Experience MyReset &amp; The Commons
                </span>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  Step directly into our introductory MyReset workspace, read practical guides in The Commons, or browse Community Circles.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigateTo('/companion')}
                    className="px-4 py-2.5 rounded-xl bg-[#542F3A] hover:bg-[#3E212A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#E9BBA7]" aria-hidden="true" />
                    <span>Enter MyReset Workspace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('/insights')}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAEDE7] border border-[#E2D9C8] text-[#542F3A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                    <span>Browse The Commons</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('/community')}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAEDE7] border border-[#E2D9C8] text-[#542F3A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Users className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                    <span>Community Circles</span>
                  </button>
                </div>
              </div>

              {/* Stage 04: Optional Membership Invitation */}
              <div className="p-5 rounded-2xl bg-white border border-[#E2D9C8] space-y-2.5">
                <div className="flex items-center gap-2 text-[#542F3A]">
                  <Sparkles className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    04 · Optional Annual Membership
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#54504B] leading-relaxed">
                  Whenever you feel ready to deepen your commitment—including one annual seat in The 30-Day Reset—you can review or upgrade to Annual Membership (KES 1,000/year).
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('/membership#upgrade')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C96B4B] hover:text-[#B05537] cursor-pointer pt-1"
                >
                  <span>Become an Annual Member — KES 1,000/year</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Footer Utilities */}
            <div className="pt-4 border-t border-[#E2D9C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetForm}
                className="text-xs text-[#54504B] hover:text-[#292725] flex items-center gap-1.5 py-1 transition-colors min-h-[36px] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Register another participant</span>
              </button>

              <a
                href={waSupportHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#542F3A] hover:text-[#C96B4B] font-semibold inline-flex items-center gap-1.5"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                <span>Questions? WhatsApp +254 708 649 608</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
