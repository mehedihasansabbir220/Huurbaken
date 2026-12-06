import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { TestDataNote } from '@/components/common/TestDataNote';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/page-metadata';

export function generateMetadata({ params }: PageProps<'/[locale]/imprint'>) {
  return pageMetadata(params, '/imprint', 'imprint');
}

export default async function Page({ params }: PageProps<'/[locale]/imprint'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.imprint');
  const { street, postcode, city, country } = site.address;

  const rows: [string, React.ReactNode][] = [
    [t('labels.company'), 'Huurbaken GmbH'],
    [
      t('labels.address'),
      <>
        {street}
        <br />
        {postcode} {city}
        <br />
        {country}
      </>,
    ],
    [t('labels.represented'), t('labels.representedValue')],
    [
      t('labels.contact'),
      <>
        <a href={site.phoneHref} className="link-inline">
          {site.phone}
        </a>
        <br />
        <a href={`mailto:${site.email}`} className="link-inline">
          {site.email}
        </a>
      </>,
    ],
    [t('labels.registry'), site.registry],
    [t('labels.vat'), site.vatId],
    [t('labels.responsible'), t('labels.representedValue')],
  ];

  return (
    <>
      <PageHero title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container className="max-w-3xl">
          <TestDataNote>{t('testData')}</TestDataNote>
          <dl className="divide-mist border-mist mt-8 divide-y border-y">
            {rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
                <dt className="text-navy-900 font-semibold">{label}</dt>
                <dd className="text-stone-500 sm:col-span-2">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="text-h3 mt-12">{t('disclaimer.title')}</h2>
          <p className="mt-3 text-stone-500">{t('disclaimer.text')}</p>
        </Container>
      </Section>
    </>
  );
}
