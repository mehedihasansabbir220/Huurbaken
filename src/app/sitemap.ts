import type { MetadataRoute } from 'next';
import { type AppPathname, routing } from '@/i18n/routing';
import { languageAlternates, localizedUrl } from '@/lib/seo';

/** Pages that are noindex and therefore left out of the sitemap. */
const EXCLUDED: AppPathname[] = ['/thank-you'];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = (Object.keys(routing.pathnames) as AppPathname[]).filter((p) => !EXCLUDED.includes(p));
  return pages.flatMap((page) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(page, locale),
      changeFrequency: 'monthly' as const,
      priority: page === '/' ? 1 : page === '/get-an-offer' ? 0.9 : 0.7,
      alternates: { languages: languageAlternates(page) },
    })),
  );
}
