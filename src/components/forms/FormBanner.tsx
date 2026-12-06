import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Form-level error (delivery failed / rate limited). Announced politely; values stay in the form. */
export function FormBanner({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        'flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-small text-destructive',
        className,
      )}
    >
      <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
