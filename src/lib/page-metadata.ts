import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { AppPathname, Locale } from '@/i18n/routing';
import { buildMetadata } from './seo';

type PageKey =
  | 'home'
  | 'howItWorks'
  | 'whatWeBuy'
  | 'about'
  | 'faq'
  | 'getAnOffer'
  | 'thankYou'
  | 'contact'
  | 'privacy'
  | 'imprint';

/** generateMetadata helper: title + description from `pages.<key>` in the page's locale. */
export async function pageMetadata(
  params: Promise<{ locale: string }>,
  page: AppPathname,
  key: PageKey,
  options: { noindex?: boolean } = {},
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: `pages.${key}` });
  const title = key === 'home' ? `${t('title')} | Huurbaken` : t('title');
  return buildMetadata({
    locale: locale as Locale,
    page,
    title,
    description: t('description'),
    ...options,
  });
}
