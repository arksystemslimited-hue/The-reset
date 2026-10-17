import React, { useState } from 'react';
import {
  X,
  Globe,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Mail,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface ProductionDomainGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentHost?: string;
}

export const ProductionDomainGuideModal: React.FC<ProductionDomainGuideModalProps> = ({
  isOpen,
  onClose,
  currentHost = typeof window !== 'undefined' ? window.location.hostname : 'startwiser.vercel.app',
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const isCurrentProduction = currentHost === 'startwiser.vercel.app';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs">
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 bg-[#FAF8F5] border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1B3629]/10 text-[#1B3629] flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Production Setup: startwiser.vercel.app
              </h3>
              <p className="text-xs text-stone-500">
                How Firebase authentication and Vercel email delivery work together.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/50 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-stone-700">
          {/* Key Distinction Alert */}
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-950 flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-900 text-sm">
                Important: Emails vs. Firebase Authorized Domains
              </p>
              <p className="leading-relaxed text-[11px] text-amber-800">
                • <strong>Emails</strong> are dispatched on the server side by Vercel serverless functions using <strong>Gmail SMTP</strong> (<code className="bg-amber-100/70 px-1 py-0.5 rounded font-mono">GMAIL_APP_PASSWORD</code>). They do <em>not</em> need Firebase URL configuration.
                <br />
                • <strong>Firebase Authorized Domains</strong> are required for <strong>Google Sign-In</strong> (Admin login) on your live URL.
              </p>
            </div>
          </div>

          {/* Current Domain Badge */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 block">
                Current Access Host
              </span>
              <span className="font-mono font-semibold text-sm text-stone-900">
                {currentHost}
              </span>
            </div>
            {isCurrentProduction ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Production Domain Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-200/80 text-stone-700">
                Target: startwiser.vercel.app
              </span>
            )}
          </div>

          {/* Step 1: Firebase Console Authorized Domains */}
          <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#1B3629] text-white flex items-center justify-center font-bold text-[10px]">
                  1
                </span>
                <h4 className="font-bold text-stone-900 text-sm">
                  Add to Firebase Authorized Domains (For Admin Sign-In)
                </h4>
              </div>
              <a
                href="https://console.firebase.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1B3629] hover:underline font-semibold flex items-center gap-1 text-[11px]"
              >
                <span>Open Firebase</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <p className="text-stone-600 leading-relaxed">
              In the Firebase Console, you must whitelist <code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-stone-900 font-bold">startwiser.vercel.app</code> so that Google Sign-In popups are allowed on your production domain:
            </p>

            <ol className="list-decimal list-inside space-y-1.5 text-stone-700 pl-1 font-sans">
              <li>Open your project in <strong>Firebase Console</strong>.</li>
              <li>Go to <strong>Authentication</strong> (in the left Build menu) &gt; click the <strong>Settings</strong> tab at the top.</li>
              <li>Click <strong>Authorized domains</strong> in the submenu.</li>
              <li>Click <strong>Add domain</strong>, paste the domain below, and click <strong>Add</strong>.</li>
            </ol>

            <div className="flex items-center justify-between bg-stone-50 p-2.5 rounded-lg border border-stone-200 font-mono text-xs">
              <span className="text-stone-900 font-bold select-all">startwiser.vercel.app</span>
              <button
                type="button"
                onClick={() => handleCopy('startwiser.vercel.app', 'domain')}
                className="px-2.5 py-1 rounded bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 text-[11px] font-sans font-medium flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copiedKey === 'domain' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Domain</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Step 2: Vercel Environment Variables */}
          <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#1B3629] text-white flex items-center justify-center font-bold text-[10px]">
                  2
                </span>
                <h4 className="font-bold text-stone-900 text-sm">
                  Vercel Environment Variables (For Registration Emails)
                </h4>
              </div>
              <a
                href="https://vercel.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1B3629] hover:underline font-semibold flex items-center gap-1 text-[11px]"
              >
                <span>Open Vercel</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <p className="text-stone-600 leading-relaxed">
              In your <strong>Vercel Project Settings &gt; Environment Variables</strong>, ensure the following variables are present for <strong>Production</strong> and <strong>Preview</strong>:
            </p>

            <div className="space-y-2 font-mono text-[11px]">
              {/* GMAIL_USER */}
              <div className="flex items-center justify-between bg-stone-50 p-2 rounded-lg border border-stone-200">
                <div>
                  <span className="text-stone-500 font-sans text-[10px] block font-bold">Variable Name:</span>
                  <span className="text-stone-900 font-bold">GMAIL_USER</span>
                  <span className="text-stone-500 font-sans ml-2">= thereset.startwiser@gmail.com</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('thereset.startwiser@gmail.com', 'user')}
                  className="p-1.5 rounded hover:bg-stone-200/60 text-stone-600"
                  title="Copy email"
                >
                  {copiedKey === 'user' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* GMAIL_APP_PASSWORD */}
              <div className="flex items-center justify-between bg-stone-50 p-2 rounded-lg border border-stone-200">
                <div>
                  <span className="text-stone-500 font-sans text-[10px] block font-bold">Variable Name:</span>
                  <span className="text-stone-900 font-bold">GMAIL_APP_PASSWORD</span>
                  <span className="text-stone-500 font-sans ml-2 text-[10px]">(16-character Google App Password)</span>
                </div>
                <a
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1 rounded bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 text-[10px] font-sans font-medium flex items-center gap-1"
                >
                  <span>Generate Code</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* ADMIN_PASSCODE */}
              <div className="flex items-center justify-between bg-stone-50 p-2 rounded-lg border border-stone-200">
                <div>
                  <span className="text-stone-500 font-sans text-[10px] block font-bold">Variable Name:</span>
                  <span className="text-stone-900 font-bold">ADMIN_PASSCODE</span>
                  <span className="text-stone-500 font-sans ml-2">= reset2026!</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('reset2026!', 'passcode')}
                  className="p-1.5 rounded hover:bg-stone-200/60 text-stone-600"
                  title="Copy passcode"
                >
                  {copiedKey === 'passcode' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-stone-500 italic">
              Note: After updating environment variables in Vercel, always trigger a <strong>Redeploy</strong> from the Deployments tab so the changes take effect.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#FAF8F5] border-t border-stone-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#1B3629] hover:bg-[#13241C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
