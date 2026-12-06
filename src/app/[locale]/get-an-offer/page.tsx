import { Phone } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CheckList } from '@/components/common/CheckList';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { LeadForm } from '@/components/forms/LeadForm';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/page-metadata';

const TICKS = ['reply', 'tenant', 'fees', 'noObligation'] as const;

export function generateMetadata({ params }: PageProps<'/[locale]/get-an-offer'>) {
  return pageMetadata(params, '/get-an-offer', 'getAnOffer');
}

export default async function Page({ params }: PageProps<'/[locale]/get-an-offer'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.getAnOffer');

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('description')} />
      <div className="bg-white pb-16 md:pb-20 lg:pb-28">
        <Container className="relative z-10 -mt-6 grid gap-8 md:-mt-8 lg:grid-cols-12 lg:gap-12">
          <LeadForm className="lg:col-span-8" />
          {/* Trust sidebar: below the form on mobile, sticky beside it from lg. */}
          <aside className="rounded-panel bg-navy-900 on-navy self-start p-6 text-white/80 md:p-8 lg:sticky lg:top-28 lg:col-span-4">
            <h2 className="text-h4 text-white">{t('aside.title')}</h2>
            <CheckList
              items={TICKS.map((k) => t(`aside.ticks.${k}`))}
              className="mt-6 [&_li]:text-white [&_li>span:first-child]:bg-white/10 [&_svg]:text-amber-400"
            />
            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="font-semibold text-white">{t('aside.callTitle')}</p>
              <p className="text-small mt-1">{t('aside.callText')}</p>
              <a
                href={site.phoneHref}
                className="font-heading text-h4 mt-4 inline-flex items-center gap-2 text-white hover:text-amber-400"
              >
                <Phone aria-hidden className="size-5" />
                {site.phone}
              </a>
              <p className="text-small mt-1 text-white/60">{t('aside.hours')}</p>
            </div>
          </aside>
        </Container>
      </div>
    </>
  );
}
