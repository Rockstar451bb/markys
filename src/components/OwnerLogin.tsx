import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Loader2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import supabase from '../lib/supabase';
import { googleEnabled, signInWithGoogle } from '../lib/googleAuth';

type Props = {
  onSuccess?: () => void;
  showBackLink?: boolean;
};

export default function OwnerLogin({ onSuccess, showBackLink = true }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!supabase) {
      setError('Owner sign-in is unavailable.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-white/12 bg-ink-900 p-8">
      {showBackLink && (
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ink-400 transition hover:text-signal"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to site
        </Link>
      )}

      <div className="mt-6 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center bg-signal text-ink-950">
          <Truck className="h-5 w-5" strokeWidth={2.4} />
        </span>
        <h1 className="display text-3xl text-bone-50">Owner sign in</h1>
      </div>
      <p className="mt-2 text-sm text-ink-400">
        View incoming quote requests and edit your contact details.
      </p>

      <form onSubmit={signIn} className="mt-7 space-y-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          autoComplete="email"
          className="w-full rounded-md border border-white/12 bg-ink-950 px-4 py-3 text-sm text-bone-50 outline-none transition focus:border-signal"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoComplete="current-password"
          className="w-full rounded-md border border-white/12 bg-ink-950 px-4 py-3 text-sm text-bone-50 outline-none transition focus:border-signal"
        />
        {error && (
          <p className="flex items-center gap-2 rounded-md border border-flame/40 bg-flame/10 px-3 py-2 text-xs text-bone-50">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-flame" /> {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-signal px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-ink-950 transition hover:bg-white disabled:opacity-70"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-ink-600">
            <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
          </div>
          <button
            type="button"
            onClick={() => signInWithGoogle('HaulRate NYC')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-white/15 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-bone-50 transition hover:border-signal hover:text-signal"
          >
            Sign in with Google
          </button>
        </>
      )}

      <p className="mt-6 rounded-md border border-white/10 bg-ink-950/60 px-4 py-3 text-xs leading-relaxed text-ink-400">
        Demo owner login: <span className="font-semibold text-bone-50">owner@markysmoving.com</span> /{' '}
        <span className="font-semibold text-bone-50">haulrate2024</span>
      </p>
    </div>
  );
}
