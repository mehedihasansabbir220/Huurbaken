import type { AppPathname } from '@/i18n/routing';

/** Company data. All of it is fictional test data for the Marstark challenge. */
export const site = {
  name: 'Huurbaken',
  // NEXT_PUBLIC_SITE_URL wins; on Netlify the built-in URL (primary site address) is the fallback.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? 'http://localhost:3000').replace(
    /\/$/,
    '',
  ),
  phone: '+49 30 1234 5678',
  phoneHref: 'tel:+493012345678',
  email: 'hallo@huurbaken.example',
  address: { street: 'Musterstraße 12', postcode: '10115', city: 'Berlin', country: 'Deutschland' },
  registry: 'HRB 000000 B (Amtsgericht Berlin-Charlottenburg)',
  vatId: 'DE000000000',
} as const;

/** Main navigation (5 items, design system §6). Keys map to messages `nav.*`. */
export const mainNav = [
  { href: '/how-it-works', key: 'howItWorks' },
  { href: '/what-we-buy', key: 'whatWeBuy' },
  { href: '/about', key: 'about' },
  { href: '/faq', key: 'faq' },
  { href: '/contact', key: 'contact' },
] as const satisfies readonly { href: AppPathname; key: string }[];

export const legalNav = [
  { href: '/privacy', key: 'privacy' },
  { href: '/imprint', key: 'imprint' },
] as const satisfies readonly { href: AppPathname; key: string }[];
