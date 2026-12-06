import { getTranslations } from 'next-intl/server';

export async function SkipLink() {
  const t = await getTranslations('a11y');
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-full bg-navy-900 px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {t('skipLink')}
    </a>
  );
}
