import { getTranslations } from 'next-intl/server';
import { Container } from './Container';
import { Section } from './Section';

type PageKey = 'home' | 'howItWorks' | 'whatWeBuy' | 'about' | 'faq' | 'getAnOffer' | 'thankYou' | 'contact' | 'privacy' | 'imprint';

/** Temporary page body until the page is built (Tasks 7–8). */
export async function PageStub({ page }: { page: PageKey }) {
  const t = await getTranslations(`pages.${page}`);
  return (
    <Section tone="sand">
      <Container>
        <h1 className="max-w-[18ch] text-h1">{t('title')}</h1>
        <p className="mt-4 max-w-[55ch] text-lead text-stone-500">{t('description')}</p>
      </Container>
    </Section>
  );
}
