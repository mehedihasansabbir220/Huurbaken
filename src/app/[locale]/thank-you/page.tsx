import { CircleCheck } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { Section } from '@/components/common/Section';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/page-metadata';

const NEXT = ['call', 'offer', 'decide'] as const;

export function generateMetadata({ params }: PageProps<'/[locale]/thank-you'>) {
  return pageMetadata(params, '/thank-you', 'thankYou', { noindex: true });
}

export default async function Page({ params }: PageProps<'/[locale]/thank-you'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.thankYou');

  return (
    <Section tone="sand">
      <Container className="max-w-3xl text-center">
        <CircleCheck aria-hidden className="text-success mx-auto size-14" strokeWidth={1.75} />
        <p className="eyebrow mt-6">{t('eyebrow')}</p>
        <h1 className="text-h1 mt-3">{t('title')}</h1>
        <p className="text-lead mx-auto mt-4 max-w-[50ch] text-stone-500">{t('description')}</p>

        <div className="rounded-panel mt-12 bg-white p-6 text-left shadow-sm md:p-10">
          <h2 className="text-h3">{t('next.title')}</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {NEXT.map((key, i) => (
              <li key={key}>
                <span className="bg-navy-900 font-heading grid size-10 place-items-center rounded-full text-white">
                  {i + 1}
                </span>
                <h3 className="text-h4 mt-4">{t(`next.items.${key}.title`)}</h3>
                <p className="mt-1 text-stone-500">{t(`next.items.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4">
          <Button asChild variant="outline" size="lg">
            <Link href="/">{t('home')}</Link>
          </Button>
          <p className="text-small text-stone-500">
            {t('call')}{' '}
            <a href={site.phoneHref} className="text-navy-900 font-semibold hover:text-teal-600">
              {site.phone}
            </a>
          </p>
        </div>
      </Container>
    </Section>
  );
}
