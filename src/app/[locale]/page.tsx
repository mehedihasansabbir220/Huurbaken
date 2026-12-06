import { setRequestLocale } from 'next-intl/server';
import { CtaBand } from '@/components/sections/CtaBand';
import { FaqTeaser } from '@/components/sections/FaqTeaser';
import { Hero } from '@/components/sections/Hero';
import { Steps } from '@/components/sections/Steps';
import { Testimonials } from '@/components/sections/Testimonials';
import { TrustBar } from '@/components/sections/TrustBar';
import { UspGrid } from '@/components/sections/UspGrid';
import { WhatWeBuy } from '@/components/sections/WhatWeBuy';
import { pageMetadata } from '@/lib/page-metadata';

/** Section rhythm from docs/05-design-system.md §7. */
export function generateMetadata({ params }: PageProps<'/[locale]'>) {
  return pageMetadata(params, '/', 'home');
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Hero />
      <TrustBar />
      <UspGrid />
      <Steps />
      <WhatWeBuy />
      <Testimonials />
      <FaqTeaser />
      <CtaBand />
    </>
  );
}
