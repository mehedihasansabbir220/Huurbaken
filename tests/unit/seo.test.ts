import { describe, expect, test } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { buildMetadata, faqJsonLd, localizedUrl, organizationJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';

const base = { title: 'Werkwijze', description: 'Vier stappen.' };

describe('buildMetadata', () => {
  const m = buildMetadata({ locale: 'nl', page: '/how-it-works', ...base });

  test('canonical is the localized URL of the page', () => {
    expect(m.alternates?.canonical).toBe(`${site.url}/nl/werkwijze`);
  });

  test('hreflang alternates for nl, en and x-default (= nl)', () => {
    expect(m.alternates?.languages).toEqual({
      nl: `${site.url}/nl/werkwijze`,
      en: `${site.url}/en/how-it-works`,
      'x-default': `${site.url}/nl/werkwijze`,
    });
  });

  test('Open Graph and Twitter use the page title, locale and branded image', () => {
    expect(m.openGraph).toMatchObject({
      title: 'Werkwijze',
      description: 'Vier stappen.',
      url: `${site.url}/nl/werkwijze`,
      locale: 'nl_NL',
      alternateLocale: ['en_US'],
      siteName: 'Huurbaken',
    });
    expect(JSON.stringify(m.openGraph)).toContain('/og-image.png');
    expect(m.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  test('home: canonical without trailing slash and an absolute title', () => {
    const home = buildMetadata({ locale: 'en', page: '/', ...base });
    expect(home.alternates?.canonical).toBe(`${site.url}/en`);
    expect(home.title).toEqual({ absolute: 'Werkwijze' });
  });

  test('noindex pages get robots index:false', () => {
    expect(buildMetadata({ locale: 'en', page: '/thank-you', ...base, noindex: true }).robots).toEqual({
      index: false,
      follow: true,
    });
    expect(m.robots).toBeUndefined();
  });
});

test('localizedUrl maps internal paths to Dutch slugs', () => {
  expect(localizedUrl('/imprint', 'nl')).toBe(`${site.url}/nl/impressum`);
  expect(localizedUrl('/imprint', 'en')).toBe(`${site.url}/en/imprint`);
});

describe('JSON-LD', () => {
  test('organization has name, url, logo, contact and address', () => {
    const org = organizationJsonLd();
    expect(org).toMatchObject({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Huurbaken', telephone: site.phone, email: site.email });
    expect(org.logo).toBe(`${site.url}/brand/huurbaken-logo.svg`);
    expect(org.address).toMatchObject({ '@type': 'PostalAddress', postalCode: '10115', addressLocality: 'Berlin' });
  });

  test('faq maps questions and answers', () => {
    expect(faqJsonLd([{ q: 'Q?', a: 'A.' }])).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [{ '@type': 'Question', name: 'Q?', acceptedAnswer: { '@type': 'Answer', text: 'A.' } }],
    });
  });
});

describe('sitemap and robots', () => {
  const entries = sitemap();

  test('18 URLs: 10 routes × 2 locales minus the noindex thank-you pages', () => {
    expect(entries).toHaveLength(18);
    expect(entries.some((e) => /bedankt|thank-you/.test(e.url))).toBe(false);
    expect(entries.map((e) => e.url)).toContain(`${site.url}/nl/veelgestelde-vragen`);
  });

  test('each entry lists its language alternates', () => {
    const faq = entries.find((e) => e.url.endsWith('/en/faq'));
    expect(faq?.alternates?.languages).toEqual({ nl: `${site.url}/nl/veelgestelde-vragen`, en: `${site.url}/en/faq` });
  });

  test('robots allows crawling and points to the sitemap', () => {
    const r = robots();
    expect(r.sitemap).toBe(`${site.url}/sitemap.xml`);
    expect(r.rules).toMatchObject({ userAgent: '*', allow: '/' });
  });
});
