import { cn } from '@/lib/utils';

const tones = {
  white: 'bg-white',
  sand: 'bg-sand-50',
  navy: 'on-navy bg-navy-900 text-white/80 [&_h2]:text-white [&_h3]:text-white',
} as const;

type SectionProps = React.ComponentProps<'section'> & { tone?: keyof typeof tones };

/** Vertical rhythm 64 / 80 / 112px (design system §4) with a background tone. */
export function Section({ tone = 'white', className, ...props }: SectionProps) {
  return <section className={cn('py-16 md:py-20 lg:py-28', tones[tone], className)} {...props} />;
}
