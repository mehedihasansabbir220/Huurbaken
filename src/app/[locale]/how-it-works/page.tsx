import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CheckList } from '@/components/common/CheckList';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { CtaBand } from '@/components/sections/CtaBand';
import { STEP_KEYS } from '@/components/sections/Steps';
import { pageMetadata } from '@/lib/page-metadata';

export function generateMetadata({ params }: PageProps<'/[locale]/how-it-works'>) {
  return pageMetadata(params, '/how-it-works', 'howItWorks');
}

export default async function Page({ params }: PageProps<'/[locale]/how-it-works'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.howItWorks');
  const noNeed = ['viewings', 'repairs', 'agent', 'tenant', 'financing', 'paperwork'] as const;

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <SectionHeading
            className="lg:col-span-4"
            title={t('timeline.title')}
            lead={t('timeline.lead')}
          />
          {/* Vertical timeline: numbered navy dots on a teal line, "when" as a teal label. */}
          <ol className="lg:col-span-8">
            {STEP_KEYS.map((key, i) => (
              <li key={key} className="relative pb-12 pl-16 last:pb-0 md:pl-20">
                {i < STEP_KEYS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-12 bottom-0 left-6 w-px bg-teal-600/25"
                  />
                )}
                <span className="bg-navy-900 font-heading text-h4 absolute top-0 left-0 grid size-12 place-items-center rounded-full text-white">
                  {i + 1}
                </span>
                <p className="eyebrow">{t(`timeline.items.${key}.when`)}</p>
                <h3 className="text-h3 mt-2">{t(`timeline.items.${key}.title`)}</h3>
                <p className="mt-3 max-w-[60ch] text-stone-500">
                  {t(`timeline.items.${key}.text`)}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
      <Section tone="sand">
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <SectionHeading
            className="lg:col-span-5"
            title={t('noNeed.title')}
            lead={t('noNeed.lead')}
          />
          <CheckList
            items={noNeed.map((k) => t(`noNeed.items.${k}`))}
            className="rounded-panel gap-4 bg-white p-6 shadow-sm md:p-8 lg:col-span-7"
          />
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
