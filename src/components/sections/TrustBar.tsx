import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/common/Container';

const ITEMS = ['volume', 'reply', 'fees', 'owners'] as const;

/** Navy band with big Fraunces numerals as credibility (design system §1, §7). */
export async function TrustBar() {
  const t = await getTranslations('home.trust');
  return (
    <section data-section="trust" aria-labelledby="trust-title" className="on-navy bg-navy-900 py-12 md:py-14">
      <Container>
        <h2 id="trust-title" className="sr-only">
          {t('label')}
        </h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {ITEMS.map((key) => (
            <div key={key} className="flex flex-col-reverse gap-1 lg:border-l lg:border-white/10 lg:pl-8 lg:first:border-0 lg:first:pl-0">
              <dt className="text-small text-white/70">{t(`items.${key}.label`)}</dt>
              <dd className="font-heading text-h1 whitespace-nowrap text-white tabular-nums">{t(`items.${key}.value`)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-small text-white/50">{t('note')}</p>
      </Container>
    </section>
  );
}
