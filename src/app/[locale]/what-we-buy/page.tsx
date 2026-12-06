import { Building2, HandCoins, Hammer, HeartHandshake, KeyRound, Scale } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CheckList } from '@/components/common/CheckList';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { CtaBand } from '@/components/sections/CtaBand';
import { PropertyCards } from '@/components/sections/WhatWeBuy';
import { Card } from '@/components/ui/card';
import { pageMetadata } from '@/lib/page-metadata';

const SITUATIONS = [
  { key: 'inherited', Icon: HeartHandshake },
  { key: 'management', Icon: KeyRound },
  { key: 'retirement', Icon: HandCoins },
  { key: 'tenant', Icon: Scale },
  { key: 'portfolio', Icon: Building2 },
  { key: 'repairs', Icon: Hammer },
] as const;

export function generateMetadata({ params }: PageProps<'/[locale]/what-we-buy'>) {
  return pageMetadata(params, '/what-we-buy', 'whatWeBuy');
}

export default async function Page({ params }: PageProps<'/[locale]/what-we-buy'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.whatWeBuy');
  const tb = await getTranslations('home.buy');
  const conditions = ['rental', 'condition', 'regions', 'size'] as const;

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container>
          <SectionHeading title={t('types.title')} lead={t('types.lead')} />
          <PropertyCards t={tb} className="mt-8 md:mt-12" />
        </Container>
      </Section>
      <Section tone="sand">
        <Container>
          <SectionHeading title={t('situations.title')} lead={t('situations.lead')} />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-12 lg:grid-cols-3 lg:gap-6">
            {SITUATIONS.map(({ key, Icon }) => (
              <li key={key}>
                <Card className="text-body ring-mist h-full gap-0 rounded-lg p-6 lg:p-8">
                  <span className="grid size-12 place-items-center rounded-full bg-teal-600/10">
                    <Icon aria-hidden className="size-6 text-teal-600" strokeWidth={1.75} />
                  </span>
                  <h3 className="text-h4 mt-5">{t(`situations.items.${key}.title`)}</h3>
                  <p className="mt-2 text-stone-500">{t(`situations.items.${key}.text`)}</p>
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <Section tone="white">
        <Container className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <SectionHeading className="lg:col-span-5" title={t('conditions.title')} />
          <CheckList
            items={conditions.map((k) => t(`conditions.items.${k}`))}
            className="gap-4 lg:col-span-7"
          />
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
