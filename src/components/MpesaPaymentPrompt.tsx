import React, { useState, useEffect, useRef } from 'react';
import {
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface MpesaPaymentPromptProps {
  initialPhone: string;
  name: string;
  email: string;
  amount?: number;
  onPaymentSuccess?: (receiptNumber: string) => void;
}

export const MpesaPaymentPrompt: React.FC<MpesaPaymentPromptProps> = ({
  initialPhone,
  name,
  email,
  amount = 1000,
  onPaymentSuccess,
}) => {
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [isInitiating, setIsInitiating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(null);
  const [displayPhone, setDisplayPhone] = useState<string>(initialPhone);
  const [promptSent, setPromptSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPaid, setIsPaid] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const [showManualPaybill, setShowManualPaybill] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const pollIntervalRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // Trigger STK Push prompt to the user's phone
  const handleInitiatePayment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setIsInitiating(true);

    try {
      const res = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phoneNumber.trim(),
          name,
          email,
          amount,
          accountReference: 'TheReset',
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setCheckoutRequestId(data.checkoutRequestId);
        setDisplayPhone(data.displayPhone || phoneNumber);
        setPromptSent(true);
        setIsEditingPhone(false);
        setSecondsRemaining(60);
        startPolling(data.checkoutRequestId);
        startCountdown();
      } else {
        setErrorMsg(data.error || 'Could not send M-Pesa prompt. Please verify your phone number.');
      }
    } catch (err: any) {
      console.error('Error initiating M-Pesa prompt:', err);
      setErrorMsg('Network error connecting to M-Pesa. Please try again or use manual Paybill below.');
    } finally {
      setIsInitiating(false);
    }
  };

  // Countdown timer for STK prompt (60s)
  const startCountdown = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Poll transaction status
  const startPolling = (cId: string) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/mpesa/query?checkoutRequestId=${encodeURIComponent(cId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'SUCCESS') {
            handlePaymentComplete(data.receiptNumber || 'MPESA-' + Date.now().toString().slice(-6));
          } else if (data.status === 'CANCELLED' || data.status === 'FAILED') {
            clearInterval(pollIntervalRef.current);
            setErrorMsg('Payment was cancelled or rejected on the phone. You can tap below to try again.');
          }
        }
      } catch (pollErr) {
        // silent retry
      }
    }, 3000);
  };

  // Manual trigger if user already entered PIN on their phone
  const handleConfirmPinEntered = async () => {
    if (!checkoutRequestId) return;
    setIsVerifying(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/mpesa/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkoutRequestId,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        handlePaymentComplete(data.receiptNumber);
      } else {
        setErrorMsg(data.error || 'Payment verification in progress. Please wait a moment...');
      }
    } catch (err) {
      setErrorMsg('Could not verify status. Please tap again in a few seconds.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handlePaymentComplete = (receipt: string) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setReceiptNumber(receipt);
    setIsPaid(true);
    setPromptSent(false);
    if (onPaymentSuccess) {
      onPaymentSuccess(receipt);
    }
  };

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  return (
    <div className="bg-white border-2 border-emerald-600/30 rounded-2xl p-6 sm:p-7 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-lg shadow-sm">
            M
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Lipa Na M-Pesa Online
              </span>
              <span className="text-[10px] text-stone-500 font-medium">Instant STK Push</span>
            </div>
            <h3 className="text-base font-serif font-bold text-stone-900 mt-0.5">
              Pay with M-Pesa PIN Prompt
            </h3>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold block">
            Amount
          </span>
          <span className="text-lg font-bold text-emerald-800">
            KSh {amount.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="mt-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <div className="flex-1">
            <p className="font-semibold">Notice</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* SUCCESS STATE */}
      {isPaid ? (
        <div className="mt-6 text-center py-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 border-2 border-emerald-500 mx-auto flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9 stroke-[2.3]" />
          </div>

          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300 inline-block mb-2">
            Payment Verified & Enrolled
          </span>

          <h4 className="font-serif text-2xl font-bold text-stone-900">
            Thank You, {name.split(' ')[0]}!
          </h4>
          <p className="text-xs text-stone-600 mt-1 max-w-sm mx-auto">
            Your M-Pesa payment has been received and your spot in The Reset is officially confirmed.
          </p>

          {/* Receipt card */}
          <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 max-w-md mx-auto text-left">
            <div className="flex items-center justify-between border-b border-emerald-200/80 pb-2 mb-2">
              <span className="text-[11px] uppercase tracking-wider text-emerald-900 font-bold">
                M-Pesa Receipt Code
              </span>
              <span className="font-mono text-base font-bold text-emerald-950">
                {receiptNumber}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-emerald-900">
              <div>
                <span className="text-emerald-700 block text-[10px] uppercase">Participant</span>
                <span className="font-medium">{name}</span>
              </div>
              <div>
                <span className="text-emerald-700 block text-[10px] uppercase">Amount Paid</span>
                <span className="font-bold">KSh {amount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* WhatsApp community access */}
          <div className="mt-6 max-w-md mx-auto space-y-3">
            <a
              href={`https://wa.me/254722161957?text=${encodeURIComponent(
                `Hi! I have completed my M-Pesa payment for The Reset.\n\nReceipt: ${receiptNumber}\nName: ${name}\nEmail: ${email}\nAmount: KSh ${amount.toLocaleString()}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold text-sm rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Connect with The Reset on WhatsApp</span>
            </a>
            <p className="text-[11px] text-stone-500">
              A copy of your payment receipt has also been dispatched to <strong>{email}</strong>.
            </p>
          </div>
        </div>
      ) : promptSent ? (
        /* PROMPT SENT / AWAITING PIN STATE */
        <div className="mt-6">
          {/* Simulated Mobile Phone STK Push Prompt Card */}
          <div className="bg-stone-900 text-white rounded-2xl p-5 shadow-lg border border-stone-800 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs uppercase tracking-wider font-mono text-emerald-400 font-bold">
                  SIM TOOLKIT PROMPT ACTIVE
                </span>
              </div>
              <span className="text-xs font-mono text-stone-400">
                {secondsRemaining}s remaining
              </span>
            </div>

            <div className="text-center py-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                <Smartphone className="w-6 h-6 animate-bounce" />
              </div>

              <h4 className="text-base font-bold text-white tracking-tight">
                Check Your Phone Screen
              </h4>
              <p className="text-xs text-stone-300 mt-1 max-w-sm mx-auto">
                An M-Pesa payment prompt for <strong className="text-emerald-400">KSh {amount.toLocaleString()}</strong> has been sent to{' '}
                <strong className="text-white">{displayPhone}</strong>.
              </p>

              {/* Realistic Phone STK Push Dialog Simulation */}
              <div className="mt-4 p-4 rounded-xl bg-stone-800 border border-stone-700 max-w-sm mx-auto text-left shadow-inner">
                <p className="text-[11px] text-stone-400 font-mono uppercase tracking-wide">
                  Lipa na M-Pesa Online
                </p>
                <p className="text-xs text-stone-100 font-medium mt-1">
                  Pay KSh {amount.toLocaleString()}.00 to <span className="text-emerald-400 font-semibold">The Reset</span>?
                </p>
                <div className="mt-3 flex items-center justify-between bg-stone-900 px-3 py-2 rounded-lg border border-stone-700">
                  <span className="text-xs text-stone-400 font-mono">Enter PIN:</span>
                  <span className="text-sm tracking-widest text-emerald-400 font-mono">● ● ● ●</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-5 pt-4 border-t border-stone-800 flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="button"
                onClick={handleConfirmPinEntered}
                disabled={isVerifying}
                className="w-full sm:flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow transition-all flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-60"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying M-Pesa PIN...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>I've Entered My M-Pesa PIN</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleInitiatePayment()}
                disabled={isInitiating}
                className="w-full sm:w-auto py-3 px-4 bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isInitiating ? 'animate-spin' : ''}`} />
                <span>Resend Prompt</span>
              </button>
            </div>
          </div>

          <p className="text-center text-[11px] text-stone-500 mt-3">
            Didn't receive the prompt on your phone? Check network coverage or use the manual Paybill option below.
          </p>
        </div>
      ) : (
        /* INITIAL READY TO PAY STATE */
        <div className="mt-5 space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-stone-900">
                    Prompt sent directly to your phone handset
                  </p>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    Clicking below will pop up the official Safaricom PIN dialog on your phone. You only need to type your M-Pesa PIN.
                  </p>
                </div>
              </div>
            </div>

            {/* Target Phone confirmation */}
            <div className="mt-3.5 pt-3 border-t border-emerald-200/70 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-bold block">
                  M-Pesa Mobile Number
                </span>
                {!isEditingPhone ? (
                  <span className="font-mono text-sm font-bold text-stone-900">
                    {phoneNumber || 'Not provided'}
                  </span>
                ) : (
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 0712 345 678"
                    className="mt-1 px-3 py-1.5 rounded border border-emerald-300 bg-white text-xs font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-emerald-700 w-44"
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsEditingPhone(!isEditingPhone)}
                className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold underline decoration-dotted"
              >
                {isEditingPhone ? 'Done' : 'Change number'}
              </button>
            </div>
          </div>

          {/* Big Action Button */}
          <button
            type="button"
            onClick={() => handleInitiatePayment()}
            disabled={isInitiating || !phoneNumber}
            className="w-full py-4 px-6 bg-[#00875A] hover:bg-[#00704A] text-white font-bold text-sm sm:text-base tracking-wider uppercase rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-60"
          >
            {isInitiating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Sending Prompt to Phone...</span>
              </>
            ) : (
              <>
                <Smartphone className="w-5 h-5 stroke-[2.2]" />
                <span>PAY WITH M-PESA (PROMPT MY PHONE)</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Manual Paybill Fallback Accordion */}
      <div className="mt-5 pt-4 border-t border-stone-200">
        <button
          type="button"
          onClick={() => setShowManualPaybill(!showManualPaybill)}
          className="w-full flex items-center justify-between text-xs text-stone-600 hover:text-stone-900 transition-colors py-1"
        >
          <span className="font-medium">
            {showManualPaybill ? 'Hide manual Paybill instructions' : 'Prefer to pay manually via Paybill 542542?'}
          </span>
          {showManualPaybill ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showManualPaybill && (
          <div className="mt-3 p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5 text-xs text-stone-800">
            <div className="flex items-center justify-between p-2 rounded bg-white border border-stone-200">
              <div>
                <span className="text-[10px] uppercase font-semibold text-stone-500 block">Paybill Number</span>
                <span className="font-mono font-bold text-stone-900 text-sm">542542</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('542542', 'paybill')}
                className="px-2.5 py-1 text-xs border rounded hover:bg-stone-50 flex items-center gap-1 text-stone-600"
              >
                {copiedField === 'paybill' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedField === 'paybill' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between p-2 rounded bg-white border border-stone-200">
              <div>
                <span className="text-[10px] uppercase font-semibold text-stone-500 block">Account Number</span>
                <span className="font-mono font-bold text-stone-900 text-sm">02407742106150</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('02407742106150', 'account')}
                className="px-2.5 py-1 text-xs border rounded hover:bg-stone-50 flex items-center gap-1 text-stone-600"
              >
                {copiedField === 'account' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedField === 'account' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between p-2 rounded bg-white border border-stone-200">
              <div>
                <span className="text-[10px] uppercase font-semibold text-stone-500 block">Amount</span>
                <span className="font-mono font-bold text-stone-900 text-sm">KSh {amount.toLocaleString()}</span>
              </div>
              <span className="text-[11px] text-stone-500">Includes workbook</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
