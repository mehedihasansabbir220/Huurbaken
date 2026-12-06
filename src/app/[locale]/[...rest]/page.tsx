import { notFound } from 'next/navigation';

/** Any unknown path under a locale renders the localized [locale]/not-found.tsx (404 status, noindex). */
export default function CatchAll() {
  notFound();
}
