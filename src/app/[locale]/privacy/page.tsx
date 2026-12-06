import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { TestDataNote } from '@/components/common/TestDataNote';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/page-metadata';

const SECTIONS = [
  'controller',
  'data',
  'purpose',
  'legal',
  'retention',
  'sharing',
  'rights',
  'cookies',
] as const;

export function generateMetadata({ params }: PageProps<'/[locale]/privacy'>) {
  return pageMetadata(params, '/privacy', 'privacy');
}

export default async function Page({ params }: PageProps<'/[locale]/privacy'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.privacy');
  const { street, postcode, city } = site.address;
  const vars = { address: `${street}, ${postcode} ${city}`, email: site.email };

  return (
    <>
      <PageHero title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container className="max-w-3xl">
          <TestDataNote>{t('testData')}</TestDataNote>
          <p className="text-small mt-6 text-stone-500">{t('updated')}</p>
          {SECTIONS.map((key) => (
            <section key={key} className="mt-10">
              <h2 className="text-h3">{t(`sections.${key}.title`)}</h2>
              <p className="mt-3 text-stone-500">{t(`sections.${key}.text`, vars)}</p>
            </section>
          ))}
        </Container>
      </Section>
    </>
  );
}
