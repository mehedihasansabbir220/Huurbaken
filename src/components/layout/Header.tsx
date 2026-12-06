'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Logo } from '@/components/brand/Logo';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/button';
import { Link, usePathname } from '@/i18n/navigation';
import { mainNav } from '@/lib/site';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileMenu } from './MobileMenu';

/** Sticky header: transparent at the top, white + shadow after 16px of scroll (design system §6). */
export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-[background-color,box-shadow] duration-150',
        scrolled ? 'bg-white shadow-md' : 'bg-transparent',
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link href="/" aria-label={t('a11y.home')} className="shrink-0 rounded-md">
          <Logo className="h-7 w-auto sm:h-8" />
        </Link>

        <nav aria-label={t('nav.label')} className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {mainNav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-11 items-center rounded-full px-3 text-[0.9375rem] font-medium transition-colors duration-150',
                      active ? 'text-teal-600' : 'text-navy-900 hover:text-teal-600',
                    )}
                  >
                    {t(`nav.${item.key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden lg:flex" />
          <Button asChild size="md" className="hidden sm:inline-flex">
            <Link href="/get-an-offer">
              {t('header.cta')}
              <ArrowRight className="transition-transform duration-150 group-hover/button:translate-x-0.5" />
            </Link>
          </Button>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
