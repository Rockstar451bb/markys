import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';

export function PageLoader({ label = 'Loading rates...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-950 text-bone-100">
      <Loader2 className="h-8 w-8 animate-spin text-signal" />
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-400">{label}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-flame/40 bg-flame/10 px-4 py-3 text-sm text-ink-900 sm:flex-row sm:items-center sm:justify-between">
      <span className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0 text-flame" />
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-ink-900 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-bone-50 transition hover:bg-ink-800"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </button>
      )}
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin`} />;
}
