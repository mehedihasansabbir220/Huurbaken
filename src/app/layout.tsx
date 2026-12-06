import type { Metadata } from 'next';
import { fraunces, inter } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Huurbaken',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="nl" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
