import { Mail, MapPin, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/brand/Logo';
import { Container } from '@/components/common/Container';
import { Link } from '@/i18n/navigation';
import { legalNav, mainNav, site } from '@/lib/site';

/** Prerendered and cached (Cache Components forbids raw `new Date()` during prerender). */
async function currentYear() {
  'use cache';
  return new Date().getFullYear();
}

const linkCls = 'rounded-sm transition-colors duration-150 hover:text-amber-400';

export async function Footer() {
  const t = await getTranslations();
  const year = await currentYear();

  return (
    <footer className="on-navy bg-navy-900 pb-20 text-white/80 md:pb-0">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr_1fr] lg:py-20">
        <div className="max-w-sm">
          <Link href="/" aria-label={t('a11y.home')} className="inline-block rounded-md">
            <Logo variant="white" className="h-8 w-auto" />
          </Link>
          <p className="mt-4 text-small">{t('footer.tagline')}</p>
        </div>

        <nav aria-label={t('footer.pages')}>
          <h2 className="font-sans text-eyebrow text-amber-400 uppercase">{t('footer.pages')}</h2>
          <ul className="mt-4 space-y-2.5 text-small">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkCls}>
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-eyebrow text-amber-400 uppercase">{t('footer.contact')}</h2>
          <ul className="mt-4 space-y-3 text-small">
            <li className="flex gap-3">
              <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <a href={site.phoneHref} className={linkCls}>
                {site.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <a href={`mailto:${site.email}`} className={linkCls}>
                {site.email}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-400" />
              <address className="not-italic">
                {site.address.street}
                <br />
                {site.address.postcode} {site.address.city}
              </address>
            </li>
          </ul>
        </div>

        <nav aria-label={t('footer.legal')}>
          <h2 className="font-sans text-eyebrow text-amber-400 uppercase">{t('footer.legal')}</h2>
          <ul className="mt-4 space-y-2.5 text-small">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkCls}>
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-small text-white/60 sm:flex-row sm:justify-between">
          <p>
            © {year} {site.name}. {t('footer.rights')}
          </p>
          <p>{t('footer.testData')}</p>
        </Container>
      </div>
    </footer>
  );
}
