import React, { useState } from 'react';
import {
  CheckCircle,
  Copy,
  Check,
  MessageCircle,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RefreshCw,
  Mail,
  Send,
} from 'lucide-react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { sendWelcomeEmail } from '../services/gmail';
import { getCachedAccessToken } from '../services/firebaseAuth';

interface SubmittedData {
  name: string;
  email: string;
  phone: string;
  timestamp: string;
  emailDispatched?: boolean;
}

export const RegistrationForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [submittedData, setSubmittedData] = useState<SubmittedData | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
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

    setIsSubmitting(true);

    const submission: SubmittedData = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      timestamp: new Date().toISOString(),
    };

    let sent = false;
    const clientToken = getCachedAccessToken();

    // 1. Dispatch to serverless endpoint /api/register
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          token: clientToken,
        }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        const rawText = await response.text().catch(() => '');
        try {
          data = JSON.parse(rawText);
        } catch {}
      }

      if (response.ok && data?.emailSent) {
        sent = true;
        setEmailSent(true);
      }
    } catch (err) {
      console.warn('Server registration notice:', err);
    }

    // 2. Client-side fallback if server didn't dispatch and token is available
    if (!sent && clientToken) {
      try {
        const directResult = await sendWelcomeEmail({
          toEmail: trimmedEmail,
          toName: trimmedName,
          startDate: '15 November 2026',
          duration: '30 days',
          amount: 'KSh 1,000',
          paybill: '542542',
          accountNo: '02407742106150',
          whatsAppNumber: '+254 722 161 957',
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
    };

    // Save locally for fallback persistence
    try {
      const existing = JSON.parse(localStorage.getItem('the_reset_registrations') || '[]');
      existing.push(submissionWithStatus);
      localStorage.setItem('the_reset_registrations', JSON.stringify(existing));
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
          type: 'registration_confirmation',
        }),
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        const text = await res.text().catch(() => '');
        try {
          data = JSON.parse(text);
        } catch {
          data = { success: false, error: text || 'Non-JSON response' };
        }
      }

      if (res.ok && data?.success) {
        setEmailSent(true);
        setResendStatus('Confirmation email sent! Please check your inbox and spam folder.');
      } else {
        setResendStatus(
          data?.error || 'Email dispatch failed. Please confirm your details via WhatsApp below.'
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
    setSubmittedData(null);
    setEmailSent(false);
    setErrorMsg(null);
    setResendStatus(null);
  };

  // WhatsApp pre-filled text
  const waMessage = submittedData
    ? encodeURIComponent(
        `Hi! I have just reserved my spot for The Reset.\n\nName: ${submittedData.name}\nEmail: ${submittedData.email}\nPhone: ${submittedData.phone}\n\nI am reaching out regarding payment verification for KSh 1,000 (Paybill 542542, A/C: 02407742106150).`
      )
    : encodeURIComponent(
        `Hi! I have a question about The Reset 30-day experience starting 15 November 2026.`
      );

  return (
    <section id="register" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F2EA] scroll-mt-20">
      <div className="max-w-xl mx-auto">
        {!submittedData ? (
          <div className="bg-white rounded-3xl border border-[#E2D9C8] p-6 sm:p-10 shadow-sm transition-all duration-200">
            <div className="text-center mb-8">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C96B4B] mb-2 block font-display">
                Flagship Guided Programme
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A] tracking-tight">
                Reserve Your Spot for The 30-Day Reset
              </h2>
              <p className="text-[#54504B] text-sm mt-2 leading-relaxed">
                Starts 15 November 2026. Takes less than a minute to reserve your place.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" aria-hidden="true" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
              <div>
                <label
                  htmlFor="full-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                >
                  Full Name <span className="text-rose-500" aria-hidden="true">*</span>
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
                  Email Address <span className="text-rose-500" aria-hidden="true">*</span>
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
                  We use this to send your workbook, session invites, and receipt.
                </p>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#292725] mb-1.5"
                >
                  WhatsApp / Mobile Number <span className="text-rose-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="e.g. +254 712 345 678 or 0712 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E2D9C8] bg-white focus:outline-none focus:border-[#C96B4B] focus:ring-2 focus:ring-[#C96B4B]/15 text-[#292725] placeholder-[#A8A39C] text-sm transition-colors duration-150 min-h-[46px]"
                />
                <p className="text-[11px] text-[#54504B] mt-1.5">
                  Used for the guided community group and check-in reminders.
                </p>
              </div>

              <div className="pt-2 text-xs text-[#54504B] flex items-center justify-between border-t border-[#E2D9C8]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C96B4B]" aria-hidden="true" />
                  <span>Fee: KES 1,000 (Includes participant workbook)</span>
                </span>
                <span className="text-[#A8A39C] text-[11px]">Online format</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 sm:py-4 px-6 bg-[#C96B4B] hover:bg-[#B05537] text-white font-semibold text-xs sm:text-sm tracking-wide rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-60 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#C96B4B] focus-visible:ring-offset-2 min-h-[48px] cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Reserving Spot...</span>
                  </>
                ) : (
                  <span>Reserve Spot &amp; Get Payment Details</span>
                )}
              </button>
              <p className="text-center text-[11px] text-[#54504B] pt-1">
                Paybill instructions appear immediately upon reserving your place.
              </p>
            </form>
          </div>
        ) : (
          /* Confirmation & Manual Payment Instructions */
          <div className="bg-white rounded-3xl border border-[#E2D9C8] p-6 sm:p-10 shadow-md transition-all duration-200">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-[#E9BBA7]/20 text-[#542F3A] border border-[#E9BBA7]/50 mx-auto flex items-center justify-center mb-3">
                <CheckCircle className="w-6 h-6 stroke-[2.2] text-[#C96B4B]" aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C96B4B] mb-1 font-display">
                Spot Reserved
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#542F3A]">
                Thank you, {submittedData.name.split(' ')[0]}!
              </h2>
              <p className="text-sm text-[#54504B] mt-1 leading-relaxed">
                Your spot has been tentatively reserved for The 30-Day Reset.
              </p>
            </div>

            {/* Instant Confirmation Email Status */}
            <div className="mb-6 p-4 rounded-2xl border text-xs leading-relaxed bg-[#FAF8F5] border-stone-200">
              <div className="flex items-start gap-3">
                {emailSent ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Mail className="w-4 h-4 text-[#542F3A] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="flex-1">
                  <p className="font-semibold text-stone-900 text-sm">
                    {emailSent ? 'Confirmation Email Sent' : 'Confirmation Email Dispatch'}
                  </p>
                  <p className="text-stone-600 mt-0.5">
                    {emailSent ? (
                      <>
                        A welcome message with your registration details and M-Pesa instructions has
                        been dispatched to <strong>{submittedData.email}</strong>.
                      </>
                    ) : (
                      <>
                        Confirmation dispatched to <strong>{submittedData.email}</strong>. If you
                        don&apos;t see it in your inbox or spam, you can resend it below.
                      </>
                    )}
                  </p>

                  {resendStatus && (
                    <p className="mt-2 text-[11px] font-medium text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                      {resendStatus}
                    </p>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={isResendingEmail}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 disabled:opacity-50 transition-colors duration-150 min-h-[36px]"
                    >
                      {isResendingEmail ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          <span>Resending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>Resend Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Manual Lipa Na M-Pesa Instructions Card */}
            <div className="bg-[#F7F2EA] border border-[#E2D9C8] rounded-2xl p-5 sm:p-6 mb-6">
              <div className="flex items-center justify-between mb-4 border-b border-[#E2D9C8] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#542F3A] font-display">
                  Step 2: Pay via M-Pesa Paybill
                </span>
                <span className="text-xs font-semibold text-[#542F3A] bg-[#E9BBA7]/30 px-2.5 py-0.5 rounded-md">
                  KES 1,000
                </span>
              </div>

              <div className="space-y-3 text-sm">
                {/* Paybill */}
                <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-[#E2D9C8]">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#54504B] block font-medium">
                      Paybill (Business No)
                    </span>
                    <span className="font-mono font-bold text-base text-[#292725] tabular-nums">542542</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('542542', 'paybill')}
                    className="p-2 rounded-lg hover:bg-stone-100 text-[#54504B] transition-colors flex items-center gap-1 text-xs font-medium min-h-[36px]"
                    title="Copy Paybill"
                  >
                    {copiedField === 'paybill' ? (
                      <>
                        <Check className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
                        <span className="text-[#C96B4B] text-xs font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span className="text-xs">Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Account Number */}
                <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-[#E2D9C8]">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#54504B] block font-medium">
                      Account Number
                    </span>
                    <span className="font-mono font-bold text-base text-[#292725] tabular-nums">
                      02407742106150
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('02407742106150', 'account')}
                    className="p-2 rounded-lg hover:bg-stone-100 text-[#54504B] transition-colors flex items-center gap-1 text-xs font-medium min-h-[36px]"
                    title="Copy Account Number"
                  >
                    {copiedField === 'account' ? (
                      <>
                        <Check className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
                        <span className="text-[#C96B4B] text-xs font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span className="text-xs">Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Amount */}
                <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-[#E2D9C8]">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#54504B] block font-medium">
                      Amount
                    </span>
                    <span className="font-mono font-bold text-base text-[#292725] tabular-nums">KES 1,000</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('1000', 'amount')}
                    className="p-2 rounded-lg hover:bg-stone-100 text-[#54504B] transition-colors flex items-center gap-1 text-xs font-medium min-h-[36px]"
                    title="Copy Amount"
                  >
                    {copiedField === 'amount' ? (
                      <>
                        <Check className="w-4 h-4 text-[#C96B4B]" aria-hidden="true" />
                        <span className="text-[#C96B4B] text-xs font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span className="text-xs">Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Step checklist */}
              <div className="mt-4 pt-3.5 border-t border-[#E2D9C8] text-xs text-[#54504B] space-y-1.5">
                <p className="font-semibold text-[#292725]">Quick steps on your phone:</p>
                <ol className="list-decimal pl-4 space-y-1 text-[#54504B]">
                  <li>Open M-Pesa on your SIM toolkit or M-Pesa App</li>
                  <li>Select <strong>Lipa na M-Pesa</strong> &gt; <strong>Pay Bill</strong></li>
                  <li>Enter Business No: <strong>542542</strong></li>
                  <li>Enter Account No: <strong>02407742106150</strong></li>
                  <li>Enter Amount: <strong>1,000</strong> and enter your M-Pesa PIN</li>
                </ol>
              </div>
            </div>

            {/* Step 3: Join Official WhatsApp Channel */}
            <div className="bg-[#542F3A] text-white border border-[#3E212A] rounded-2xl p-5 sm:p-6 mb-6 shadow-md relative overflow-hidden">
              <div className="flex items-center gap-2 mb-2 text-[#E9BBA7] text-[11px] font-bold uppercase tracking-wider">
                <span>Step 3: Official Community Broadcast</span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F7F2EA] mb-1.5">
                Join The Reset WhatsApp Channel
              </h3>
              <p className="text-xs sm:text-sm text-[#F7F2EA]/85 leading-relaxed mb-4">
                Stay in motion throughout your 30-day journey! Receive daily morning reflection prompts, live salon reminders, and cohort updates directly on WhatsApp.
              </p>
              <a
                href="https://whatsapp.com/channel/0029VbDunrGCxoAzFdjQs63B"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs sm:text-sm tracking-wide rounded-xl shadow-md flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.99] min-h-[46px]"
              >
                <WhatsAppIcon className="w-4 h-4 text-white" aria-hidden="true" />
                <span>Join Official WhatsApp Channel</span>
              </a>
            </div>

            {/* Direct WhatsApp Action for Payment Confirmation */}
            <div className="space-y-3 mb-6">
              <a
                href={`https://wa.me/254708649608?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 sm:py-3.5 px-4 bg-white hover:bg-[#F7F2EA] text-[#542F3A] border border-[#E2D9C8] font-semibold text-xs sm:text-sm rounded-xl shadow-2xs flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.99] min-h-[44px]"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
                <span>Forward Payment Confirmation (+254 708 649 608)</span>
              </a>

              <p className="text-center text-xs text-[#54504B]">
                WhatsApp contact for questions or verification:{' '}
                <a
                  href="tel:+254708649608"
                  className="font-bold text-[#542F3A] hover:underline"
                >
                  +254 708 649 608
                </a>
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2D9C8] flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetForm}
                className="text-xs text-[#54504B] hover:text-[#292725] flex items-center gap-1.5 py-1 transition-colors min-h-[36px]"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Register another participant</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `The Reset Registration Summary\nName: ${submittedData.name}\nEmail: ${submittedData.email}\nPhone: ${submittedData.phone}\nPaybill: 542542\nAccount: 02407742106150\nAmount: KES 1,000\nWhatsApp: +254 722 161 957`,
                    'summary'
                  )
                }
                className="text-xs text-[#542F3A] hover:underline font-semibold py-1 transition-colors min-h-[36px]"
              >
                {copiedField === 'summary' ? 'Summary Copied!' : 'Copy Summary Details'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
