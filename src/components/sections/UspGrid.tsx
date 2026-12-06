import { Euro, MessageCircle, Timer, Users } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

const ITEMS = [
  { key: 'tenant', Icon: Users },
  { key: 'costs', Icon: Euro },
  { key: 'fast', Icon: Timer },
  { key: 'personal', Icon: MessageCircle },
] as const;

export async function UspGrid() {
  const t = await getTranslations('home.usps');
  return (
    <Section tone="white" data-section="usps">
      <Container>
        <SectionHeading eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-6">
          {ITEMS.map(({ key, Icon }) => (
            <li key={key} className="rounded-lg border bg-white p-6 lg:p-8">
              <span className="grid size-12 place-items-center rounded-full bg-teal-600/10">
                <Icon aria-hidden className="size-6 text-teal-600" strokeWidth={1.75} />
              </span>
              <h3 className="mt-5 text-h3">{t(`items.${key}.title`)}</h3>
              <p className="mt-2 text-stone-500">{t(`items.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
