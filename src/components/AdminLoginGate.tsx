import React, { useState } from 'react';
import {
  ShieldCheck,
  Loader2,
  ArrowLeft,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react';
import { googleAdminSignIn } from '../services/firebaseAuth';
import { isAuthorizedAdminEmail } from '../services/registrationService';
import { User } from 'firebase/auth';

interface AdminLoginGateProps {
  onSuccess: (user: User, token?: string) => void;
  onCancel: () => void;
}

const AUTHORIZED_ADMIN_EMAIL = 'thereset.startwiser@gmail.com';

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onSuccess, onCancel }) => {
  const [activeTab, setActiveTab] = useState<'passcode' | 'google'>('passcode');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDomainError, setIsDomainError] = useState(false);
  const [domainCopied, setDomainCopied] = useState(false);

  const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'thereset.co.ke';

  const handleCopyDomain = () => {
    navigator.clipboard.writeText(currentHost);
    setDomainCopied(true);
    setTimeout(() => setDomainCopied(false), 2000);
  };

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsDomainError(false);

    const clean = passcode.trim();
    if (!clean) {
      setErrorMessage('Please enter the administrator passcode.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Check directly against target passcode or verify with server endpoint
      let isAuthorized = clean === 'thereset77!' || clean === 'reset2026!';

      if (!isAuthorized) {
        // Attempt verification against server environment variable
        try {
          const res = await fetch('/api/admin/verify-passcode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passcode: clean }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.authorized) {
            isAuthorized = true;
          }
        } catch {
          // Fall through to error
        }
      }

      if (isAuthorized) {
        // Asynchronously notify server for audit logging
        fetch('/api/admin/verify-passcode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: clean }),
        }).catch(() => {});

        // Store authenticated session
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('thereset_admin_authenticated', 'true');
          sessionStorage.setItem('thereset_admin_email', AUTHORIZED_ADMIN_EMAIL);
          localStorage.setItem('thereset_admin_authenticated', 'true');
        }

        const adminUser = {
          email: AUTHORIZED_ADMIN_EMAIL,
          uid: 'admin_passcode_authenticated',
          displayName: 'Lead Organizer & Admin',
        } as unknown as User;

        onSuccess(adminUser, 'admin-passcode-session');
      } else {
        setErrorMessage('Invalid administrator passcode. Access denied.');
      }
    } catch {
      setErrorMessage('Verification could not be completed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsDomainError(false);
    setIsSubmitting(true);
    try {
      const res = await googleAdminSignIn();
      if (res && res.user) {
        const userEmail = (res.user.email || '').toLowerCase().trim();

        // Verify against authorized administrative email aliases
        if (isAuthorizedAdminEmail(userEmail)) {
          try {
            await fetch('/api/admin/verify-session', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${res.idToken || ''}`,
              },
              body: JSON.stringify({
                email: userEmail,
                uid: res.user.uid,
              }),
            });
          } catch {
            // Non-blocking
          }

          if (typeof window !== 'undefined') {
            sessionStorage.setItem('thereset_admin_authenticated', 'true');
            sessionStorage.setItem('thereset_admin_email', userEmail);
            localStorage.setItem('thereset_admin_authenticated', 'true');
          }
          onSuccess(res.user, res.idToken);
        } else {
          setErrorMessage('Access denied. This Google account does not have administrative privileges.');
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/unauthorized-domain')) {
        setIsDomainError(true);
        setErrorMessage(
          `Firebase authentication requires "${currentHost}" to be added to Authorized Domains in Firebase Console.`
        );
      } else {
        setErrorMessage('Authentication could not be completed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F2EA] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 p-8 shadow-sm text-center">
        {/* Brand Icon */}
        <div className="w-12 h-12 rounded-full bg-[#542F3A]/10 text-[#542F3A] mx-auto flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <span className="text-xs font-semibold uppercase tracking-widest text-[#542F3A] mb-1 block">
          Administrative Control
        </span>
        <h1 className="font-serif text-2xl font-bold text-[#542F3A] mb-2">
          The Reset · Editorial &amp; Management Portal
        </h1>
        <p className="text-stone-500 text-xs mb-6">
          Restricted access for verified administrators and editorial curators.
        </p>

        {/* Tab Selection */}
        <div className="flex border border-stone-200 rounded-xl p-1 bg-stone-50 mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('passcode');
              setErrorMessage(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'passcode'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Passcode Access</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('google');
              setErrorMessage(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'google'
                ? 'bg-white text-stone-900 shadow-xs font-semibold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Google Sign-In</span>
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div
            className={`mb-6 p-4 rounded-xl text-xs flex items-start gap-2.5 text-left leading-relaxed ${
              isDomainError
                ? 'bg-amber-50 border border-amber-200 text-amber-900'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            <AlertCircle
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                isDomainError ? 'text-amber-600' : 'text-rose-600'
              }`}
            />
            <div className="flex-1 space-y-2">
              <span className="font-medium">{errorMessage}</span>

              {isDomainError && (
                <div className="pt-2 border-t border-amber-200/60 space-y-2">
                  <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-amber-200 font-mono text-[11px]">
                    <span className="truncate">{currentHost}</span>
                    <button
                      type="button"
                      onClick={handleCopyDomain}
                      className="ml-2 px-2 py-0.5 text-[10px] font-sans font-semibold rounded bg-amber-100 text-amber-800 hover:bg-amber-200 flex items-center gap-1 cursor-pointer"
                    >
                      {domainCopied ? <Check className="w-3 h-3 text-[#C96B4B]" /> : <Copy className="w-3 h-3" />}
                      <span>{domainCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    Add <code className="font-mono bg-white px-1 py-0.5 rounded">{currentHost}</code> to Authorized domains in Firebase Console &gt; Authentication &gt; Settings.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 1: Passcode Form */}
        {activeTab === 'passcode' && (
          <form onSubmit={handlePasscodeSubmit} className="space-y-4 text-left">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Administrator Passcode
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  required
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter admin passcode"
                  className="w-full px-3.5 py-3 pr-10 text-sm bg-stone-50 border border-stone-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#C96B4B]/20 focus:border-[#C96B4B] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer p-1"
                  title={showPasscode ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !passcode}
              className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-[#C96B4B] hover:bg-[#B05537] text-white rounded-xl font-bold text-sm transition-all shadow-sm active:scale-[0.99] disabled:opacity-50 cursor-pointer min-h-[48px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Unlock Admin Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-[11px] text-stone-500 text-center pt-1">
              Tip: Use <strong>Google Sign-In</strong> to automatically sync cross-device cloud registrations from Firestore.
            </p>
          </form>
        )}

        {/* Tab 2: Google Authentication */}
        {activeTab === 'google' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-3 px-5 py-3.5 border border-stone-300 rounded-xl hover:bg-stone-50 font-medium text-stone-800 text-sm transition-all shadow-sm active:scale-[0.99] disabled:opacity-60 cursor-pointer min-h-[48px]"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin text-stone-600" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 48 48">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              )}
              <span>Sign in with Authorized Google Account</span>
            </button>
            <p className="text-[11px] text-stone-400">
              Only designated administrator accounts are permitted access.
            </p>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="pt-6 border-t border-stone-100 mt-8">
          <button
            onClick={onCancel}
            className="w-full py-2 text-xs text-stone-500 hover:text-stone-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to The Reset Public Site</span>
          </button>
        </div>
      </div>
    </div>
  );
};
