import type { Metadata } from 'next';
import { type AppPathname, type Locale, routing } from '@/i18n/routing';
import { site } from './site';

const OG_LOCALE: Record<Locale, string> = { nl: 'nl_NL', en: 'en_US' };

/** Absolute URL of an internal pathname in a locale, e.g. ('/imprint', 'nl') → …/nl/impressum. */
export function localizedUrl(page: AppPathname, locale: Locale): string {
  const entry = routing.pathnames[page];
  const path = typeof entry === 'string' ? entry : entry[locale];
  return `${site.url}/${locale}${path === '/' ? '' : path}`;
}

export function languageAlternates(page: AppPathname): Record<Locale, string> {
  return Object.fromEntries(routing.locales.map((l) => [l, localizedUrl(page, l)])) as Record<
    Locale,
    string
  >;
}

type BuildMetadataInput = {
  locale: Locale;
  page: AppPathname;
  title: string;
  description: string;
  noindex?: boolean;
};

/** Per-page metadata: canonical, hreflang (nl, en, x-default → nl), Open Graph and Twitter card. */
export function buildMetadata({
  locale,
  page,
  title,
  description,
  noindex,
}: BuildMetadataInput): Metadata {
  const url = localizedUrl(page, locale);
  return {
    // Home uses its full title; other pages get the layout template "%s | Huurbaken".
    title: page === '/' ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...languageAlternates(page),
        'x-default': localizedUrl(page, routing.defaultLocale),
      },
    },
    openGraph: {
      type: 'website',
      siteName: site.name,
      title,
      description,
      url,
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}

export function organizationJsonLd() {
  const { street, postcode, city } = site.address;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    logo: `${site.url}/brand/huurbaken-logo.svg`,
    email: site.email,
    telephone: site.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: street,
      postalCode: postcode,
      addressLocality: city,
      addressCountry: 'DE',
    },
    areaServed: ['NL', 'DE'],
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
