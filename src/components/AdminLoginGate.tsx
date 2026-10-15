import React, { useState } from 'react';
import { Users, Loader2, ArrowLeft, ShieldAlert } from 'lucide-react';
import { googleSignIn } from '../services/firebaseAuth';
import { User } from 'firebase/auth';

interface AdminLoginGateProps {
  onSuccess: (user: User, token: string) => void;
  onCancel: () => void;
}

const AUTHORIZED_ADMIN_EMAIL = 'thereset.startwiser@gmail.com';

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({ onSuccess, onCancel }) => {
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignIn = async () => {
    setErrorMessage(null);
    setIsSigningIn(true);
    try {
      const res = await googleSignIn();
      if (res) {
        if (res.user.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
          onSuccess(res.user, res.accessToken);
        } else {
          setErrorMessage(`Access denied. ${res.user.email} is not authorized.`);
          setTimeout(() => {
            onCancel();
          }, 2000);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 p-8 shadow-sm text-center">
        <div className="w-12 h-12 rounded-full bg-[#1B3629]/10 text-[#1B3629] mx-auto flex items-center justify-center mb-4">
          <Users className="w-6 h-6" />
        </div>

        <span className="text-xs font-semibold uppercase tracking-widest text-[#1B3629] mb-1 block">
          Restricted Portal
        </span>
        <h1 className="font-serif text-2xl font-bold text-stone-900 mb-2">
          The Reset • Admin Login
        </h1>
        <p className="text-stone-600 text-xs mb-6">
          Access is restricted strictly to{' '}
          <strong className="font-semibold text-stone-900">{AUTHORIZED_ADMIN_EMAIL}</strong>.
        </p>

        {errorMessage && (
          <div className="mb-6 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 text-left">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleSignIn}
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

          <button
            onClick={onCancel}
            className="w-full py-2.5 text-xs text-stone-500 hover:text-stone-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Landing Page</span>
          </button>
        </div>
      </div>
    </div>
  );
};
