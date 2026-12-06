import { Fraunces, Inter } from 'next/font/google';

// Self-hosted at build time by next/font: no requests to Google from the browser (GDPR).
export const fraunces = Fraunces({
  subsets: ['latin'], // NL, EN and DE (ä ö ü ß é ë € – “ ”) are all in the latin subset
  axes: ['opsz'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin'], // NL, EN and DE (ä ö ü ß é ë € – “ ”) are all in the latin subset
  variable: '--font-inter',
  display: 'swap',
});
