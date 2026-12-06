import { Quote } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

const ITEMS = ['a', 'b', 'c'] as const;

/** Clearly labelled as fictional example stories (no fake reviews). */
export async function Testimonials() {
  const t = await getTranslations('home.testimonials');
  return (
    <Section tone="sand" data-section="testimonials">
      <Container>
        <SectionHeading eyebrow={t('eyebrow')} title={t('title')} />
        <ul className="mt-8 grid gap-6 md:mt-12 md:grid-cols-3">
          {ITEMS.map((key) => (
            <li key={key}>
              <figure className="flex h-full flex-col rounded-lg border bg-white p-6 lg:p-8">
                <Quote aria-hidden className="size-8 text-teal-600" strokeWidth={1.75} />
                <blockquote className="mt-4 flex-1 text-ink-900">“{t(`items.${key}.quote`)}”</blockquote>
                <figcaption className="mt-6 border-t pt-4">
                  <p className="font-semibold text-navy-900">{t(`items.${key}.name`)}</p>
                  <p className="text-small text-stone-500">{t(`items.${key}.place`)}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-small text-stone-500">{t('note')}</p>
      </Container>
    </Section>
  );
}
