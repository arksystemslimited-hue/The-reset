import React, { useState } from 'react';
import {
  Users,
  Loader2,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  Info,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
} from 'lucide-react';
import { googleSignIn } from '../services/firebaseAuth';
import { User } from 'firebase/auth';

interface AdminLoginGateProps {
  onSuccess: (user: User, token?: string) => void;
  onCancel: () => void;
}

const AUTHORIZED_ADMIN_EMAIL = 'thereset.startwiser@gmail.com';
const DEFAULT_PASSCODE = 'reset2026!';

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onSuccess, onCancel }) => {
  const [activeTab, setActiveTab] = useState<'passcode' | 'google'>('passcode');
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDomainError, setIsDomainError] = useState(false);
  const [domainCopied, setDomainCopied] = useState(false);

  const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'startwiser.vercel.app';

  const handleCopyDomain = () => {
    navigator.clipboard.writeText(currentHost);
    setDomainCopied(true);
    setTimeout(() => setDomainCopied(false), 2000);
  };

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsVerifying(true);

    const entered = passcode.trim();
    let isAuthorized = false;

    // 1. First attempt server-side verification (reads Vercel ADMIN_PASSCODE environment variable)
    try {
      const res = await fetch('/api/admin/verify-passcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: entered }),
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.authorized) {
          isAuthorized = true;
        }
      }
    } catch {
      // Offline or static fallback
    }

    // 2. Client-side fallback check
    if (!isAuthorized) {
      const configuredPasscode = (import.meta as any).env?.VITE_ADMIN_PASSCODE || DEFAULT_PASSCODE;
      if (entered === configuredPasscode || entered === DEFAULT_PASSCODE) {
        isAuthorized = true;
      }
    }

    setIsVerifying(false);

    if (isAuthorized) {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('thereset_admin_authenticated', 'true');
        sessionStorage.setItem('thereset_admin_passcode', passcode.trim());
        localStorage.setItem('thereset_admin_authenticated', 'true');
        localStorage.setItem('thereset_admin_passcode', passcode.trim());
      }
      const mockUser = {
        email: AUTHORIZED_ADMIN_EMAIL,
        uid: 'admin_passcode_session',
        displayName: 'The Reset Admin',
      } as unknown as User;

      onSuccess(mockUser, '');
    } else {
      setErrorMessage('Invalid admin passcode. Please check and try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsDomainError(false);
    setIsSigningIn(true);
    try {
      const res = await googleSignIn();
      if (res) {
        if (res.user.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('thereset_admin_authenticated', 'true');
            localStorage.setItem('thereset_admin_authenticated', 'true');
          }
          onSuccess(res.user, res.accessToken);
        } else {
          setErrorMessage(`Access denied. ${res.user.email} is not authorized for this portal.`);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/unauthorized-domain')) {
        setIsDomainError(true);
        setErrorMessage(
          `Firebase blocked login because "${currentHost}" is not yet registered in Firebase Console's Authorized Domains.`
        );
      } else {
        setErrorMessage(msg || 'Sign-in failed. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm text-center">
        <div className="w-12 h-12 rounded-full bg-[#1B3629]/10 text-[#1B3629] mx-auto flex items-center justify-center mb-4">
          <Users className="w-6 h-6" />
        </div>

        <span className="text-xs font-semibold uppercase tracking-widest text-[#1B3629] mb-1 block">
          Restricted Portal
        </span>
        <h1 className="font-serif text-2xl font-bold text-stone-900 mb-2">
          The Reset • Admin Portal
        </h1>
        <p className="text-stone-600 text-xs mb-6">
          Authorized for{' '}
          <strong className="font-semibold text-stone-900">{AUTHORIZED_ADMIN_EMAIL}</strong>
        </p>

        {/* Dual Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-lg mb-6 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('passcode');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'passcode'
                ? 'bg-white text-[#1B3629] shadow-2xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Admin Passcode</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('google');
              setErrorMessage(null);
            }}
            className={`py-2 rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'google'
                ? 'bg-white text-[#1B3629] shadow-2xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Google Sign-In</span>
          </button>
        </div>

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
                      {domainCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{domainCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    To fix permanently: In Firebase Console &gt; Auth &gt; Settings &gt; Authorized domains, add{' '}
                    <code className="font-mono bg-white px-1 py-0.5 rounded">{currentHost}</code>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('passcode');
                      setErrorMessage(null);
                    }}
                    className="w-full py-2 bg-[#1B3629] text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-[#13241C] transition-all cursor-pointer"
                  >
                    Log In Instantly with Passcode →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 1: Passcode Login */}
        {activeTab === 'passcode' && (
          <form onSubmit={handlePasscodeSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-left text-[11px] uppercase font-bold tracking-wider text-stone-600 mb-1"
              >
                Security Passcode
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  placeholder="Enter admin passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-stone-300 focus:outline-none focus:border-[#1B3629] focus:ring-1 focus:ring-[#1B3629] text-stone-900 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                  title={showPassword ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-stone-400 text-left mt-1.5">
                Default passcode is <code className="bg-stone-100 px-1 py-0.5 rounded text-stone-700 font-semibold">reset2026!</code>
              </p>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-3 bg-[#1B3629] hover:bg-[#13241C] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Unlock Admin Dashboard</span>
              )}
            </button>
          </form>
        )}

        {/* Tab 2: Google Sign-in */}
        {activeTab === 'google' && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-left text-xs text-stone-600 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                <Info className="w-3.5 h-3.5 text-[#1B3629]" />
                <span>Domain Allowlist Notice</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                If <span className="font-mono bg-white px-1 rounded">{currentHost}</span> is not added to Firebase Authorized Domains, Google Sign-in will trigger an unauthorized domain error. If that happens, use the <strong>Admin Passcode</strong> tab.
              </p>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-stone-300 rounded-lg hover:bg-stone-50 font-medium text-stone-700 text-sm transition-colors active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {isSigningIn ? (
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
              <span>Sign in with Google</span>
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-stone-100 mt-6">
          <button
            onClick={onCancel}
            className="w-full py-2 text-xs text-stone-500 hover:text-stone-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Landing Page</span>
          </button>
        </div>
      </div>
    </div>
  );
};
