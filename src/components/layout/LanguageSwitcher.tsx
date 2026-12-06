'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils';

type Props = { className?: string; onNavigate?: () => void; tone?: 'light' | 'dark' };

/**
 * NL | EN switch. Keeps the current page (localized pathname) and its query string,
 * e.g. /nl/aanbod-aanvragen?type=house → /en/get-an-offer?type=house.
 */
export function LanguageSwitcher({ className, onNavigate, tone = 'dark' }: Props) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('header');
  const tl = useTranslations('languages');

  return (
    <div role="group" aria-label={t('language')} className={cn('flex items-center text-sm font-semibold', className)}>
      {routing.locales.map((l, i) => {
        const active = l === locale;
        return (
          <span key={l} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className={cn('px-1', tone === 'dark' ? 'text-mist' : 'text-white/40')}>
                |
              </span>
            )}
            <Link
              href={pathname}
              locale={l}
              lang={l}
              hrefLang={l}
              title={active ? undefined : t('switchTo', { language: tl(l) })}
              aria-current={active ? 'true' : undefined}
              onClick={(e) => {
                onNavigate?.();
                const search = window.location.search;
                if (!search || active) return;
                e.preventDefault();
                router.replace(
                  { pathname, query: Object.fromEntries(new URLSearchParams(search)) },
                  { locale: l },
                );
              }}
              className={cn(
                'inline-flex h-11 min-w-11 items-center justify-center rounded-full px-2 uppercase transition-colors duration-150',
                tone === 'dark'
                  ? active
                    ? 'text-navy-900'
                    : 'text-stone-500 hover:text-navy-900'
                  : active
                    ? 'text-white'
                    : 'text-white/60 hover:text-white',
                active && 'underline decoration-amber-400 decoration-2 underline-offset-[6px]',
              )}
            >
              {l.toUpperCase()}
            </Link>
          </span>
        );
      })}
    </div>
  );
}
