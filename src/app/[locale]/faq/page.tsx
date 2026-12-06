import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { CtaBand } from '@/components/sections/CtaBand';
import { FAQ_KEYS, FaqList } from '@/components/sections/FaqList';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';

export default async function Page({ params }: PageProps<'/[locale]/faq'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.faq');
  const tq = await getTranslations('faq.items');

  // Answers are in the HTML even while collapsed, and also as FAQPage JSON-LD for search engines.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: FAQ_KEYS.map((key) => ({
      '@type': 'Question',
      name: tq(`${key}.q`),
      acceptedAnswer: { '@type': 'Answer', text: tq(`${key}.a`) },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        data-schema="faq"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <FaqList keys={FAQ_KEYS} />
          </div>
          <aside className="self-start rounded-panel bg-sand-50 p-6 md:p-8 lg:sticky lg:top-28 lg:col-span-4">
            <h2 className="text-h4">{t('more.title')}</h2>
            <p className="mt-2 text-stone-500">{t('more.text')}</p>
            <a href={site.phoneHref} className="mt-4 block font-semibold text-navy-900 hover:text-teal-600">
              {site.phone}
            </a>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/contact">{t('more.button')}</Link>
            </Button>
          </aside>
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
