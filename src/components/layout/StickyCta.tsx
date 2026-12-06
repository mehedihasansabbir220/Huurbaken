'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** Mobile-only bottom bar (< md). Appears after the first screen, hidden on the offer + thank-you pages. */
export function StickyCta() {
  const t = useTranslations('stickyCta');
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname === '/get-an-offer' || pathname === '/thank-you') return null;

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t bg-white px-5 py-2.5 transition-transform duration-250 md:hidden',
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-full',
      )}
    >
      <Button asChild size="lg" className="w-full">
        <Link href="/get-an-offer" tabIndex={visible ? undefined : -1}>
          {t('label')}
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
