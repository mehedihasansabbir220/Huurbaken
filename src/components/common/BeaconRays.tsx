import { cn } from '@/lib/utils';

/** Faint beacon-ray line motif used as decoration (design system §7). */
export function BeaconRays({ className, tone = 'amber' }: { className?: string; tone?: 'amber' | 'teal' }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 600"
      fill="none"
      className={cn('pointer-events-none', tone === 'amber' ? 'text-amber-400' : 'text-teal-600', className)}
    >
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <line x1="600" y1="0" x2="120" y2="600" />
        <line x1="600" y1="0" x2="260" y2="600" />
        <line x1="600" y1="0" x2="400" y2="600" />
        <line x1="600" y1="0" x2="0" y2="470" />
        <line x1="600" y1="0" x2="0" y2="300" />
      </g>
    </svg>
  );
}
