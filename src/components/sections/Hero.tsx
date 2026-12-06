import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import heroImage from '@/../public/images/hero-street.jpg';
import { CheckList } from '@/components/common/CheckList';
import { BeaconRays } from '@/components/common/BeaconRays';
import { Container } from '@/components/common/Container';
import { QuickLeadForm } from '@/components/forms/QuickLeadForm';

const TICKS = ['tenant', 'fees', 'reply'] as const;

/**
 * Home hero (design system §7): sand background running under the transparent header,
 * text left (7/12), quick form card over a photo right (5/12). Photo only from lg up.
 */
export async function Hero() {
  const t = await getTranslations('home.hero');
  const ticks = TICKS.map((k) => t(`ticks.${k}`));

  return (
    <section
      data-section="hero"
      className="relative -mt-16 overflow-hidden bg-sand-50 pt-16 lg:-mt-[72px] lg:pt-[72px]"
    >
      <BeaconRays className="absolute -top-10 -right-24 hidden w-[36rem] opacity-25 md:block" />
      <Container className="relative grid gap-10 py-10 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20">
        <div className="lg:col-span-7">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h1 className="mt-3 max-w-[16ch] text-h1">
            {t.rich('title', {
              em: (chunks) => <em className="font-heading text-teal-600 italic">{chunks}</em>,
            })}
          </h1>
          <p className="mt-5 max-w-[50ch] text-lead text-stone-500">{t('lead')}</p>
          <CheckList items={ticks} className="mt-8 hidden lg:flex" />
        </div>

        <div className="relative lg:col-span-5">
          <div className="relative lg:overflow-hidden lg:rounded-panel lg:p-8 lg:pt-56">
            <Image
              src={heroImage}
              alt={t('imageAlt')}
              // Next 16: `priority` is deprecated. Eager + high priority, no preload: the photo is
              // hidden below lg, where `sizes` makes the browser fetch only a tiny variant.
              loading="eager"
              fetchPriority="high"
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 1px"
              className="absolute inset-0 hidden size-full object-cover lg:block"
            />
            <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-t from-navy-900/60 via-navy-900/10 to-transparent lg:block" />
            <QuickLeadForm className="relative" />
          </div>
          <CheckList items={ticks} className="mt-8 lg:hidden" />
        </div>
      </Container>
    </section>
  );
}
