import { Info } from 'lucide-react';

/** Visible "this is test data" banner for legal pages (the company is fictional). */
export function TestDataNote({ children }: { children: React.ReactNode }) {
  return (
    <p data-test-data className="flex items-start gap-3 rounded-lg border border-amber-400/60 bg-amber-400/10 p-4 text-small text-ink-900">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-500" />
      {children}
    </p>
  );
}
