import { defineRouting } from 'next-intl/routing';

// Route folders are English; Dutch URLs come from this table (docs/01-architecture.md §5).
export const routing = defineRouting({
  locales: ['nl', 'en'],
  defaultLocale: 'nl',
  localePrefix: 'always',
  pathnames: {
    '/': '/',
    '/how-it-works': { nl: '/werkwijze', en: '/how-it-works' },
    '/what-we-buy': { nl: '/wat-wij-kopen', en: '/what-we-buy' },
    '/about': { nl: '/over-ons', en: '/about' },
    '/faq': { nl: '/veelgestelde-vragen', en: '/faq' },
    '/get-an-offer': { nl: '/aanbod-aanvragen', en: '/get-an-offer' },
    '/thank-you': { nl: '/bedankt', en: '/thank-you' },
    '/contact': { nl: '/contact', en: '/contact' },
    '/privacy': { nl: '/privacy', en: '/privacy' },
    '/imprint': { nl: '/impressum', en: '/imprint' },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
