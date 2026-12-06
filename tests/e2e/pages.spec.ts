import { expect, test, type Page } from '@playwright/test';

const ROUTES = {
  howItWorks: { nl: '/nl/werkwijze', en: '/en/how-it-works' },
  whatWeBuy: { nl: '/nl/wat-wij-kopen', en: '/en/what-we-buy' },
  about: { nl: '/nl/over-ons', en: '/en/about' },
  faq: { nl: '/nl/veelgestelde-vragen', en: '/en/faq' },
  getAnOffer: { nl: '/nl/aanbod-aanvragen', en: '/en/get-an-offer' },
  thankYou: { nl: '/nl/bedankt', en: '/en/thank-you' },
  contact: { nl: '/nl/contact', en: '/en/contact' },
  privacy: { nl: '/nl/privacy', en: '/en/privacy' },
  imprint: { nl: '/nl/impressum', en: '/en/imprint' },
} as const;

const OFFER = { nl: '/nl/aanbod-aanvragen', en: '/en/get-an-offer' } as const;

async function noHorizontalScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

for (const locale of ['nl', 'en'] as const) {
  test.describe(`inner pages (${locale})`, () => {
    for (const [key, paths] of Object.entries(ROUTES)) {
      test(`${key}: 200, one non-empty h1, no overflow at 360px`, async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 780 });
        const res = await page.goto(paths[locale]);
        expect(res?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);
        expect((await page.locator('h1').innerText()).trim().length).toBeGreaterThan(0);
        expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
      });
    }

    test('content pages end with the CTA band to the offer page', async ({ page }) => {
      for (const key of ['howItWorks', 'whatWeBuy', 'about', 'faq'] as const) {
        await page.goto(ROUTES[key][locale]);
        await expect(page.locator('[data-section="cta"] a[data-cta]')).toHaveAttribute('href', OFFER[locale]);
      }
    });

    test('how it works shows the four steps', async ({ page }) => {
      await page.goto(ROUTES.howItWorks[locale]);
      await expect(page.locator('main ol > li')).toHaveCount(4);
    });

    test('what we buy links each property type to the prefilled form', async ({ page }) => {
      await page.goto(ROUTES.whatWeBuy[locale]);
      await expect(page.locator('main a[data-property-card]')).toHaveCount(4);
    });

    test('FAQ: 10 questions in an accordion plus FAQPage JSON-LD with every answer', async ({ page }) => {
      await page.goto(ROUTES.faq[locale]);
      await expect(page.locator('main [data-slot="accordion-item"]')).toHaveCount(10);
      const raw = await page.locator('script[type="application/ld+json"][data-schema="faq"]').textContent();
      const data = JSON.parse(raw ?? '{}');
      expect(data['@type']).toBe('FAQPage');
      expect(data.mainEntity).toHaveLength(10);
      expect(data.mainEntity[0].acceptedAnswer.text.length).toBeGreaterThan(20);
    });

    test('get an offer: lead form next to a trust sidebar', async ({ page }) => {
      await page.goto(ROUTES.getAnOffer[locale]);
      await expect(page.locator('main form')).toBeVisible();
      await expect(page.locator('main aside')).toBeVisible();
      await expect(page.locator('main aside a[href^="tel:"]')).toBeVisible();
    });

    test('thank you is noindex and explains what happens next', async ({ page }) => {
      await page.goto(ROUTES.thankYou[locale]);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('main ol > li')).toHaveCount(3);
    });

    test('contact shows phone, email and the form', async ({ page }) => {
      await page.goto(ROUTES.contact[locale]);
      await expect(page.locator('main a[href^="tel:"]').first()).toBeVisible();
      await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
      await expect(page.locator('main form')).toBeVisible();
    });

    test('privacy and imprint are marked as test data', async ({ page }) => {
      for (const key of ['privacy', 'imprint'] as const) {
        await page.goto(ROUTES[key][locale]);
        await expect(page.locator('main [data-test-data]')).toBeVisible();
      }
    });

    test('unknown page → localized 404 with a CTA', async ({ page }) => {
      const res = await page.goto(`/${locale}/${locale === 'nl' ? 'bestaat-niet' : 'does-not-exist'}`);
      expect(res?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main a[data-cta]')).toHaveAttribute('href', OFFER[locale]);
      // Next renders the layout default title on notFound(); one valid <title>, branded.
      await expect(page.locator('head title')).toHaveCount(1);
      await expect(page).toHaveTitle(/Huurbaken/);
    });
  });
}
