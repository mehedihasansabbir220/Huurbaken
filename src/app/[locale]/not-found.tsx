import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { BeaconRays } from '@/components/common/BeaconRays';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');
  return (
    <section className="relative overflow-hidden bg-sand-50 py-20 md:py-28">
      <BeaconRays className="absolute -top-24 -right-24 hidden w-[30rem] opacity-25 md:block" />
      <Container className="relative max-w-3xl text-center">
        <p className="eyebrow">{t('eyebrow')}</p>
        <h1 className="mt-3 text-h1">{t('title')}</h1>
        <p className="mx-auto mt-5 max-w-[50ch] text-lead text-stone-500">{t('text')}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/get-an-offer" data-cta>
              {t('cta')}
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">{t('home')}</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
