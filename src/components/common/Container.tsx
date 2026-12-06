import { cn } from '@/lib/utils';

/** Page-width wrapper: 1200px max, 20/32/40px side padding (design system §4). */
export function Container({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-site px-5 md:px-8 lg:px-10', className)} {...props} />;
}
