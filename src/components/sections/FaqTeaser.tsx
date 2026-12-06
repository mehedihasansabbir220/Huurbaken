import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { FAQ_TEASER, FaqList } from './FaqList';

export async function FaqTeaser() {
  const t = await getTranslations('home.faq');
  const tc = await getTranslations('header');
  return (
    <Section tone="white" data-section="faq">
      <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} />
          <div className="mt-8 flex flex-col items-start gap-4">
            <Button asChild variant="outline" size="lg">
              <Link href="/get-an-offer" data-cta>
                {tc('cta')}
                <ArrowRight />
              </Link>
            </Button>
            <Link href="/faq" className="link-inline font-medium">
              {t('link')}
            </Link>
          </div>
        </div>
        <div className="lg:col-span-7">
          <FaqList keys={FAQ_TEASER} />
        </div>
      </Container>
    </Section>
  );
}
