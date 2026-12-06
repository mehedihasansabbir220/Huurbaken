import { Fraunces, Inter } from 'next/font/google';

// Self-hosted at build time by next/font: no requests to Google from the browser (GDPR).
export const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
});
