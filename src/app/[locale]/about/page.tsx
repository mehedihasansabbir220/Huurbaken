import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import aboutImage from '@/../public/images/about-village.jpg';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { CtaBand } from '@/components/sections/CtaBand';
import { TrustBar } from '@/components/sections/TrustBar';
import { Card } from '@/components/ui/card';
import { pageMetadata } from '@/lib/page-metadata';

const VALUES = ['fair', 'clear', 'human'] as const;

export function generateMetadata({ params }: PageProps<'/[locale]/about'>) {
  return pageMetadata(params, '/about', 'about');
}

export default async function Page({ params }: PageProps<'/[locale]/about'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.about');

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="text-h2">{t('story.title')}</h2>
            <p className="text-lead mt-6 max-w-[60ch] text-stone-500">{t('story.p1')}</p>
            <p className="mt-4 max-w-[60ch] text-stone-500">{t('story.p2')}</p>
          </div>
          <Image
            src={aboutImage}
            alt={t('story.imageAlt')}
            placeholder="blur"
            sizes="(min-width: 1024px) 560px, 100vw"
            className="rounded-panel aspect-[4/3] w-full object-cover shadow-md lg:col-span-6"
          />
        </Container>
      </Section>
      <TrustBar />
      <Section tone="sand">
        <Container>
          <SectionHeading title={t('values.title')} />
          <ul className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3 lg:gap-6">
            {VALUES.map((key) => (
              <li key={key}>
                <Card className="text-body ring-mist h-full gap-0 rounded-lg p-6 lg:p-8">
                  <span aria-hidden className="block h-1 w-10 rounded-full bg-amber-400" />
                  <h3 className="text-h3 mt-5">{t(`values.items.${key}.title`)}</h3>
                  <p className="mt-2 text-stone-500">{t(`values.items.${key}.text`)}</p>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
