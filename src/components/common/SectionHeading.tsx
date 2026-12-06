import { cn } from '@/lib/utils';

type Props = {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
  className?: string;
};

/** Eyebrow → 12px → H2 → 16px → lead (design system §4). */
export function SectionHeading({ eyebrow, title, lead, align = 'left', as: Tag = 'h2', className }: Props) {
  return (
    <div className={cn(align === 'center' && 'mx-auto text-center', 'max-w-3xl', className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag className={cn(Tag === 'h1' ? 'text-h1' : 'text-h2', eyebrow && 'mt-3')}>{title}</Tag>
      {lead && (
        <p className={cn('mt-4 max-w-[55ch] text-lead text-stone-500', align === 'center' && 'mx-auto')}>{lead}</p>
      )}
    </div>
  );
}
