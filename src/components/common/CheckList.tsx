import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Teal check-tick list (hero ticks, sidebars, "what you don't need to do"). */
export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {items.map((label) => (
        <li key={label} className="flex items-start gap-3 font-medium text-navy-900">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-600/10">
            <Check aria-hidden className="size-4 text-teal-600" strokeWidth={2.5} />
          </span>
          <span className="pt-0.5">{label}</span>
        </li>
      ))}
    </ul>
  );
}
