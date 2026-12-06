import { ArrowRight, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { BeaconRays } from '@/components/common/BeaconRays';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';

/** Navy closing band on every page: H2 + amber CTA + phone (design system §7). */
export async function CtaBand() {
  const t = await getTranslations('home.cta');
  return (
    <section data-section="cta" className="on-navy relative overflow-hidden bg-navy-900 py-16 md:py-20 lg:py-24">
      <BeaconRays className="absolute -top-16 -right-16 w-[30rem] opacity-15" />
      <Container className="relative text-center">
        <h2 className="mx-auto max-w-[20ch] text-h2 text-white">{t('title')}</h2>
        <p className="mx-auto mt-4 max-w-[50ch] text-lead text-white/80">{t('text')}</p>
        <div className="mt-8 flex flex-col items-center gap-5">
          <Button asChild size="xl" className="w-full sm:w-auto">
            <Link href="/get-an-offer" data-cta>
              {t('button')}
              <ArrowRight />
            </Link>
          </Button>
          <p className="text-small text-white/70">
            {t('call')}{' '}
            <a href={site.phoneHref} className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-amber-400">
              <Phone aria-hidden className="size-4" />
              {site.phone}
            </a>
          </p>
        </div>
      </Container>
    </section>
  );
}
