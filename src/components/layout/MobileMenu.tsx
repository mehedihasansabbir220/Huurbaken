'use client';

import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Link, usePathname } from '@/i18n/navigation';
import { mainNav } from '@/lib/site';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';

/** Below lg: hamburger → right-hand Sheet (Radix: focus trap, Esc, aria-expanded). */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const t = useTranslations();
  const pathname = usePathname();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('header.openMenu')} className="text-navy-900 lg:hidden">
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className="w-full max-w-sm gap-0 bg-white p-0 sm:max-w-sm">
        <div className="flex h-16 items-center justify-between border-b px-5">
          <SheetTitle className="font-heading text-h4 text-navy-900">{t('header.menuTitle')}</SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label={t('header.closeMenu')} className="text-navy-900">
              <X className="size-6" />
            </Button>
          </SheetClose>
        </div>
        <nav aria-label={t('nav.label')} className="flex-1 overflow-y-auto px-5 py-4">
          <ul className="flex flex-col">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={cn(
                    'flex min-h-13 items-center border-b border-mist text-[1.25rem] font-medium text-navy-900',
                    pathname === item.href && 'text-teal-600',
                  )}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
          <LanguageSwitcher className="mt-6 -ml-2" onNavigate={close} />
        </nav>
        <div className="border-t p-5">
          <Button asChild size="xl" className="w-full">
            <Link href="/get-an-offer" onClick={close}>
              {t('header.cta')}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
