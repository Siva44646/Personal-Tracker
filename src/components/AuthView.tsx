import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { Card } from './ui/Cards';

export const AuthView: React.FC = () => {
  const {
    isCloudConfigured,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendConfirmationEmail,
  } = useTracker();

  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showResendVerification, setShowResendVerification] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setShowResendVerification(false);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await signInWithEmail(email.trim(), password);
        if (res.error) {
          setError(res.error);
          if (res.error.toLowerCase().includes('not confirmed')) {
            setShowResendVerification(true);
          }
        }
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const res = await signUpWithEmail(
          email.trim(),
          password,
          username.trim() || undefined
        );
        if (res.error) {
          setError(res.error);
        } else if (res.needsEmailVerification) {
          setMessage(
            'Account created! Check your email inbox to confirm your address, then sign in.'
          );
          setShowResendVerification(true);
          setMode('login');
        }
      } else {
        const res = await sendPasswordReset(email.trim());
        if (res.error) {
          setError(res.error);
        } else {
          setMessage('Password reset link sent to your email.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await resendConfirmationEmail(email.trim());
      if (res.error) {
        setError(res.error);
      } else {
        setMessage('Confirmation email sent again. Check your inbox and spam folder.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex items-center justify-center p-4 relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-96"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% -15%, rgba(255,255,255,0.1), transparent 72%)',
        }}
      />

      <div className="w-full max-w-md space-y-5 relative z-10 luxury-enter">
        <div className="text-center space-y-2">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-black font-bold text-sm shadow-[0_0_28px_rgba(255,255,255,0.22)]">
            A90
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            AI Dev 90 · Cloud Sync
          </h1>
          <p className="text-xs text-zinc-400">
            One account, one database — synchronized across mobile, tablet, and laptop
          </p>
        </div>

        {!isCloudConfigured ? (
          <Card className="p-6 space-y-4 border-amber-500/35">
            <div className="flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-white">
                  Supabase Configuration Required
                </h2>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Add your Supabase Project URL and Anon/Publishable Key to{' '}
                  <code className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono-num">
                    .env.local
                  </code>{' '}
                  (and Vercel Environment Variables for production):
                </p>
              </div>
            </div>
            <pre className="p-3 rounded-xl bg-black border border-white/[0.1] text-[11px] font-mono-num text-zinc-200 overflow-x-auto">
{`VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY`}
            </pre>
            <p className="text-[11px] text-zinc-400">
              Your existing local progress in this browser is safe and will automatically migrate into your Supabase account on first sign-in.
            </p>
          </Card>
        ) : (
          <Card className="p-6 space-y-5">
            <div className="grid grid-cols-2 rounded-xl p-1 bg-white/[0.05] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setMessage(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setMessage(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-300 text-xs space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {showResendVerification && (
                  <button
                    type="button"
                    onClick={() => void handleResendVerification()}
                    className="underline underline-offset-4 text-white font-medium cursor-pointer"
                  >
                    Resend confirmation email
                  </button>
                )}
              </div>
            )}

            {message && (
              <div className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-300 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoComplete="username"
                      placeholder="e.g., Siva"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/[0.14] bg-black text-white text-sm focus:outline-none focus:border-white/40"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/[0.14] bg-black text-white text-sm focus:outline-none focus:border-white/40"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-white/[0.14] bg-black text-white text-sm focus:outline-none focus:border-white/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="luxury-btn-white w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {mode === 'login'
                    ? 'Sign In & Sync'
                    : mode === 'signup'
                    ? 'Create Account & Migrate Data'
                    : 'Send Password Reset Email'}
                </span>
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'reset' ? 'login' : 'reset');
                  setError(null);
                  setMessage(null);
                }}
                className="hover:text-white underline underline-offset-4 cursor-pointer"
              >
                {mode === 'reset' ? 'Back to Sign In' : 'Forgot password?'}
              </button>
              <span className="inline-flex items-center gap-1">
                <Cloud className="w-3.5 h-3.5" />
                <span>RLS Protected</span>
              </span>
            </div>
          </Card>
        )}

        <p className="text-center text-[11px] text-zinc-500">
          Existing local progress is safely merged on first login—never overwritten.
        </p>
      </div>
    </div>
  );
};
