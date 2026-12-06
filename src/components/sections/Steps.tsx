import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export const STEP_KEYS = ['contact', 'review', 'offer', 'notary'] as const;

/** Four numbered steps joined by a line: vertical on mobile, horizontal from lg. */
export function StepList({ t }: { t: (key: string) => string }) {
  return (
    <ol className="grid gap-8 lg:grid-cols-4 lg:gap-6">
      {STEP_KEYS.map((key, i) => {
        const last = i === STEP_KEYS.length - 1;
        return (
          <li key={key} className="relative pl-16 lg:pl-0">
            <span
              aria-hidden
              className={cn(
                'absolute bg-teal-600/25',
                last ? 'hidden' : 'top-12 bottom-[-2rem] left-6 w-px lg:top-6 lg:right-[-1.5rem] lg:bottom-auto lg:left-12 lg:h-px lg:w-auto',
              )}
            />
            <span className="absolute top-0 left-0 grid size-12 place-items-center rounded-full bg-navy-900 font-heading text-h4 text-white lg:static">
              {i + 1}
            </span>
            <h3 className="text-h3 lg:mt-6">{t(`items.${key}.title`)}</h3>
            <p className="mt-2 text-stone-500">{t(`items.${key}.text`)}</p>
          </li>
        );
      })}
    </ol>
  );
}

export async function Steps() {
  const t = await getTranslations('home.steps');
  const tc = await getTranslations('header');
  return (
    <Section tone="sand" data-section="steps">
      <Container>
        <SectionHeading eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
        <div className="mt-10 md:mt-14">
          <StepList t={t} />
        </div>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <Button asChild size="lg">
            <Link href="/get-an-offer" data-cta>
              {tc('cta')}
              <ArrowRight />
            </Link>
          </Button>
          <Link href="/how-it-works" className="link-inline font-medium">
            {t('link')}
          </Link>
        </div>
      </Container>
    </Section>
  );
}
