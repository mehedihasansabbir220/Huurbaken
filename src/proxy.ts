import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Next 16 renamed middleware.ts → proxy.ts. Handles locale detection, redirects and localized paths.
export default createMiddleware(routing);

export const config = {
  // Everything except API, Next internals, and files with an extension (icons, images, sitemap…).
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
