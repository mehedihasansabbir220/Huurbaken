import { expect, test, type Page } from '@playwright/test';

/** The language switch lives in the header on desktop and in the menu sheet on mobile. */
async function switchTo(page: Page, label: 'EN' | 'NL') {
  const inHeader = page.getByRole('banner').getByRole('link', { name: label, exact: true });
  if (await inHeader.isVisible()) {
    await inHeader.click();
    return;
  }
  await page.getByRole('button', { name: /menu/i }).click();
  await page.getByRole('dialog').getByRole('link', { name: label, exact: true }).click();
}

test.describe('locale routing', () => {
  // Spec (01-architecture §5): `/` → /nl, or /en when the browser prefers English.
  test('/ redirects a Dutch browser to /nl with <html lang="nl">', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'nl-NL' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/nl$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
    await ctx.close();
  });

  test('/ redirects an English browser to /en', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'en-US' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
    await ctx.close();
  });

  test('/ falls back to /nl for other languages', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'fr-FR' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/nl$/);
    await ctx.close();
  });

  test('/en serves English with <html lang="en">', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('Dutch pathnames resolve', async ({ page }) => {
    const res = await page.goto('/nl/werkwijze');
    expect(res?.status()).toBe(200);
  });
});

test.describe('language switch keeps the page', () => {
  test('/nl/werkwijze → EN → /en/how-it-works', async ({ page }) => {
    await page.goto('/nl/werkwijze');
    await switchTo(page, 'EN');
    await expect(page).toHaveURL(/\/en\/how-it-works$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('query string survives the switch (Review Focus #4)', async ({ page }) => {
    await page.goto('/nl/aanbod-aanvragen?type=house&postcode=1234AB');
    await switchTo(page, 'EN');
    await expect(page).toHaveURL(/\/en\/get-an-offer\?type=house&postcode=1234AB$/);
  });

  test('/nl/bedankt → EN → /en/thank-you', async ({ page }) => {
    await page.goto('/nl/bedankt');
    await switchTo(page, 'EN');
    await expect(page).toHaveURL(/\/en\/thank-you$/);
  });

  test('current language is marked with aria-current', async ({ page }) => {
    await page.goto('/en/about');
    const header = page.getByRole('banner');
    const menuButton = page.getByRole('button', { name: /menu/i });
    const scope = (await menuButton.isVisible()) ? (await menuButton.click(), page.getByRole('dialog')) : header;
    await expect(scope.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute('aria-current', 'true');
  });
});

test.describe('layout shell', () => {
  test('skip link jumps to main content', async ({ page }) => {
    await page.goto('/nl');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: /naar de inhoud/i });
    await expect(skip).toBeFocused();
    await expect(page.locator('main#main')).toHaveCount(1);
  });

  test('mobile menu opens, closes on Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/nl');
    await page.getByRole('button', { name: /menu/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('no horizontal scroll at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/nl');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test('pages send baseline security headers', async ({ request }) => {
  const res = await request.get('/nl');
  const h = res.headers();
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['permissions-policy']).toContain('camera=()');
});
