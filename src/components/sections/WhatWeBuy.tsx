import Image, { type StaticImageData } from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import apartment from '@/../public/images/buy-apartment.jpg';
import house from '@/../public/images/buy-house.jpg';
import mixedUse from '@/../public/images/buy-mixed-use.jpg';
import multiUnit from '@/../public/images/buy-multi-unit.jpg';
import { Container } from '@/components/common/Container';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Link } from '@/i18n/navigation';
import type { PropertyType } from '@/lib/lead/schema';
import { cn } from '@/lib/utils';

export const BUY_IMAGES: Record<PropertyType, StaticImageData> = {
  apartment,
  house,
  multi_unit: multiUnit,
  mixed_use: mixedUse,
};
const ORDER: PropertyType[] = ['house', 'apartment', 'multi_unit', 'mixed_use'];

/** Four property-type cards; each whole card links to the offer form with the type preselected. */
export function PropertyCards({ t, className }: { t: (key: string) => string; className?: string }) {
  return (
    <ul className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-4', className)}>
      {ORDER.map((key) => (
        <li key={key}>
          {/* Whole card is a link: opens the offer form with this property type preselected. */}
          <Link
            href={{ pathname: '/get-an-offer', query: { type: key } }}
            data-property-card
            className="group block h-full cursor-pointer rounded-lg"
          >
            <div className="overflow-hidden rounded-lg">
              <Image
                src={BUY_IMAGES[key]}
                alt={t(`items.${key}.alt`)}
                placeholder="blur"
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
            <h3 className="mt-5 text-h3 transition-colors group-hover:text-teal-600">
              {t(`items.${key}.title`)}
              {' '}
                  <ArrowRight aria-hidden className="inline-block size-5 align-[-0.1em] transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </h3>
            <p className="mt-2 text-stone-500">{t(`items.${key}.text`)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function WhatWeBuy() {
  const t = await getTranslations('home.buy');
  return (
    <Section tone="white" data-section="what-we-buy">
      <Container>
        <SectionHeading eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
        <PropertyCards t={t} className="mt-8 md:mt-12" />
        <Link href="/what-we-buy" className="link-inline mt-10 inline-block font-medium">
          {t('link')}
        </Link>
      </Container>
    </Section>
  );
}
