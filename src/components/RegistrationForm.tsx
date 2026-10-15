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
} from 'lucide-react';
import { sendWelcomeEmail } from '../services/gmail';
import { getCachedAccessToken } from '../services/firebaseAuth';

interface SubmittedData {
  name: string;
  email: string;
  phone: string;
  timestamp: string;
}

export const RegistrationForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [submittedData, setSubmittedData] = useState<SubmittedData | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(false);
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
      setErrorMsg('Please enter a valid WhatsApp or mobile number (e.g. 0722... or +254...).');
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

      if (response.ok) {
        const data = await response.json();
        if (data.emailSent) {
          sent = true;
          setEmailSent(true);
        }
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

    const submissionWithStatus = {
      ...submission,
      emailDispatched: sent,
    };

    // Save locally
    try {
      const existing = JSON.parse(localStorage.getItem('the_reset_registrations') || '[]');
      existing.push(submissionWithStatus);
      localStorage.setItem('the_reset_registrations', JSON.stringify(existing));
    } catch {}

    setSubmittedData(submissionWithStatus);
    setIsSubmitting(false);
  };

  const handleResetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setSubmittedData(null);
    setEmailSent(false);
    setErrorMsg(null);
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
    <section id="register" className="py-16 sm:py-24 px-4 sm:px-6 bg-[#FAF8F5]">
      <div className="max-w-xl mx-auto">
        {!submittedData ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm">
            <div className="text-center mb-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#1B3629] mb-2 block">
                Quick Registration
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#151817] tracking-tight">
                Reserve Your Spot for The Reset
              </h2>
              <p className="text-stone-600 text-sm mt-2">
                Takes less than a minute. We only collect the essentials.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-6 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="full-name"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  placeholder="e.g. Wanjiru Kariuki"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:outline-none focus:border-[#1B3629] focus:ring-1 focus:ring-[#1B3629] text-stone-900 placeholder-stone-400 text-sm transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="e.g. wanjiru@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:outline-none focus:border-[#1B3629] focus:ring-1 focus:ring-[#1B3629] text-stone-900 placeholder-stone-400 text-sm transition-colors"
                />
                <p className="text-[11px] text-stone-500 mt-1">
                  We use this to send your workbook and session details.
                </p>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5"
                >
                  WhatsApp / Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="e.g. +254 712 345 678 or 0712 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:outline-none focus:border-[#1B3629] focus:ring-1 focus:ring-[#1B3629] text-stone-900 placeholder-stone-400 text-sm transition-colors"
                />
                <p className="text-[11px] text-stone-500 mt-1">
                  Used for the guided community group and check-in reminders.
                </p>
              </div>

              <div className="pt-2 text-xs text-stone-500 flex items-center justify-between border-t border-stone-100">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
                  <span>Fee: KSh 1,000 (Payable after registration)</span>
                </span>
                <span className="text-stone-400 text-[11px]">Online format</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 bg-[#1B3629] hover:bg-[#13241C] text-white font-semibold text-sm sm:text-base tracking-wider uppercase rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registering...</span>
                  </>
                ) : (
                  <span>RESERVE MY SPOT</span>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Confirmation & Payment Instructions */
          <div className="bg-white rounded-2xl border-2 border-[#1B3629]/30 p-6 sm:p-8 shadow-md">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mx-auto flex items-center justify-center mb-3">
                <CheckCircle className="w-6 h-6 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 inline-block mb-1">
                Spot Reserved
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#151817]">
                Thank you, {submittedData.name.split(' ')[0]}!
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Your spot has been tentatively reserved for The Reset.
              </p>
            </div>

            {/* Clean confirmation email note when sent, without revealing sender address */}
            {emailSent && (
              <div className="mb-6 p-3.5 rounded-lg text-xs leading-relaxed flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Confirmation Email Sent</p>
                  <p className="mt-0.5">
                    A copy of your registration details and payment instructions has been sent to{' '}
                    <strong>{submittedData.email}</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* Payment Instructions Section */}
            <div className="bg-[#FAF8F5] border border-stone-300 rounded-xl p-5 mb-6">
              <div className="flex items-center justify-between mb-3 border-b border-stone-200 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800">
                  Step 2: Complete M-Pesa Payment
                </h3>
                <span className="text-xs font-bold text-[#1B3629] bg-white px-2 py-0.5 rounded border border-stone-200">
                  KSh 1,000
                </span>
              </div>

              <div className="space-y-3">
                {/* Paybill */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-stone-200">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                      M-Pesa Paybill
                    </p>
                    <p className="font-mono text-base font-bold text-stone-900">542542</p>
                  </div>
                  <button
                    onClick={() => handleCopy('542542', 'paybill')}
                    className="px-3 py-1.5 rounded text-xs font-medium border border-stone-300 hover:bg-stone-50 flex items-center gap-1.5 text-stone-700 transition-colors"
                  >
                    {copiedField === 'paybill' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Account Number */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-stone-200">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                      Account Number
                    </p>
                    <p className="font-mono text-base font-bold text-stone-900 tracking-tight">
                      02407742106150
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy('02407742106150', 'account')}
                    className="px-3 py-1.5 rounded text-xs font-medium border border-stone-300 hover:bg-stone-50 flex items-center gap-1.5 text-stone-700 transition-colors"
                  >
                    {copiedField === 'account' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Amount */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-stone-200">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                      Amount
                    </p>
                    <p className="font-mono text-base font-bold text-stone-900">KSh 1,000</p>
                  </div>
                  <span className="text-[11px] text-stone-500">Includes workbook</span>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-amber-50/80 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <p className="font-semibold mb-0.5">Payment Verification:</p>
                <p>
                  Your spot is officially confirmed once payment has been verified. Please send your M-Pesa transaction confirmation message on WhatsApp.
                </p>
              </div>
            </div>

            {/* Direct WhatsApp Action */}
            <div className="space-y-3 mb-6">
              <a
                href={`https://wa.me/254722161957?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold text-sm rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Send Payment Confirmation on WhatsApp</span>
              </a>

              <p className="text-center text-xs text-stone-600">
                WhatsApp contact for questions:{' '}
                <a
                  href="tel:+254722161957"
                  className="font-bold text-stone-900 hover:underline"
                >
                  +254 722 161 957
                </a>
              </p>
            </div>

            <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetForm}
                className="text-xs text-stone-500 hover:text-stone-800 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Register another participant</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `The Reset Registration Summary\nName: ${submittedData.name}\nEmail: ${submittedData.email}\nPhone: ${submittedData.phone}\nPaybill: 542542\nAccount: 02407742106150\nAmount: KSh 1,000\nWhatsApp: +254 722 161 957`,
                    'summary'
                  )
                }
                className="text-xs text-[#1B3629] hover:underline font-medium"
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
