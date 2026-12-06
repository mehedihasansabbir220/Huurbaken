import { expect, test } from '@playwright/test';

const OFFER = { nl: '/nl/aanbod-aanvragen', en: '/en/get-an-offer' } as const;

for (const locale of ['nl', 'en'] as const) {
  test.describe(`home (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/${locale}`);
    });

    test('has exactly one h1 and the quick form in the hero', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1);
      const hero = page.locator('[data-section="hero"]');
      await expect(hero.locator('h1')).toBeVisible();
      await expect(hero.locator('form[method="get"]')).toBeVisible();
    });

    test('sections appear in the design-system order', async ({ page }) => {
      const order = await page.locator('main [data-section]').evaluateAll((els) =>
        els.map((e) => e.getAttribute('data-section')),
      );
      expect(order).toEqual(['hero', 'trust', 'usps', 'steps', 'what-we-buy', 'testimonials', 'faq', 'cta']);
    });

    test('every CTA leads to the offer page', async ({ page }) => {
      const ctas = page.locator('main [data-cta]');
      expect(await ctas.count()).toBeGreaterThanOrEqual(3);
      for (const href of await ctas.evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
        expect(href).toBe(OFFER[locale]);
      }
    });

    test('only the hero image is loaded with high priority', async ({ page }) => {
      const priority = page.locator('main img[fetchpriority="high"]');
      await expect(priority).toHaveCount(1);
      await expect(page.locator('[data-section="hero"] img[fetchpriority="high"]')).toHaveCount(1);
    });

    test('property cards are clickable links that preselect the type', async ({ page }) => {
      const cards = page.locator('[data-section="what-we-buy"] a[data-property-card]');
      await expect(cards).toHaveCount(4);
      await expect(cards.first()).toHaveCSS('cursor', 'pointer');
      await expect(cards.first()).toHaveAttribute('href', `${OFFER[locale]}?type=house`);
      await cards.first().click();
      await expect(page).toHaveURL(new RegExp(`${OFFER[locale]}\\?type=house$`));
    });

    test('FAQ teaser opens an answer', async ({ page }) => {
      const faq = page.locator('[data-section="faq"]');
      const first = faq.getByRole('button').first();
      await first.click();
      await expect(first).toHaveAttribute('aria-expanded', 'true');
    });
  });
}

test('home has no horizontal scroll at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/nl');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
