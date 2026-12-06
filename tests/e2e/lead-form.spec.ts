import { expect, test } from '@playwright/test';
import { copy, fillLeadByKeyboard, waitForHumanDelay } from './helpers';

test.describe('quick form → full form', () => {
  test('postcode + type on the home page prefill the offer form', async ({ page }) => {
    await page.goto('/nl');
    await page.getByLabel('Postcode van het pand').fill('1234AB');
    await page.getByRole('combobox', { name: 'Type pand' }).click();
    await page.getByRole('option', { name: 'Eengezinswoning' }).click();
    await page.getByRole('button', { name: 'Bod aanvragen' }).click();

    await expect(page).toHaveURL(/\/nl\/aanbod-aanvragen\?.*postcode=1234AB/);
    await expect(page).toHaveURL(/type=house/);
    await expect(page.getByLabel('Postcode', { exact: true })).toHaveValue('1234AB');
    await expect(page.getByRole('radio', { name: 'Eengezinswoning', exact: true })).toBeChecked();
  });
});

test.describe('multi-step lead form', () => {
  test('invalid postcode on step 1 shows a Dutch error and focuses the field', async ({ page }) => {
    await page.goto('/nl/aanbod-aanvragen');
    await page.getByRole('radio', { name: 'Eengezinswoning', exact: true }).click();
    await page.getByRole('button', { name: 'Volgende stap' }).click();
    await expect(page.getByText('Vul een geldige postcode in, bijvoorbeeld 1234 AB of 10115.')).toBeVisible();
    await expect(page.getByLabel('Postcode', { exact: true })).toBeFocused();
    await expect(page.getByLabel('Postcode', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Stap 1 van 3')).toBeVisible();
  });

  test('Back keeps the values of the previous step', async ({ page }) => {
    await page.goto('/nl/aanbod-aanvragen');
    await fillLeadByKeyboard(page, 'nl');
    await page.getByRole('button', { name: 'Vorige' }).click();
    await page.getByRole('button', { name: 'Vorige' }).click();
    await expect(page.getByLabel('Plaats', { exact: true })).toHaveValue('Utrecht');
  });

  for (const locale of ['nl', 'en'] as const) {
    test(`keyboard-only submit in ${locale} lands on the thank-you page`, async ({ page }) => {
      await page.goto(locale === 'nl' ? '/nl/aanbod-aanvragen' : '/en/get-an-offer');
      await fillLeadByKeyboard(page, locale);
      await waitForHumanDelay(page);
      await page.getByRole('button', { name: copy[locale].submit }).focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(locale === 'nl' ? /\/nl\/bedankt$/ : /\/en\/thank-you$/);
    });
  }

  test('double-clicking Send posts the lead exactly once (Review Focus #3)', async ({ page }) => {
    let actionPosts = 0;
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.headers()['next-action']) actionPosts++;
    });
    await page.goto('/nl/aanbod-aanvragen');
    await fillLeadByKeyboard(page, 'nl');
    await waitForHumanDelay(page);
    const submit = page.getByRole('button', { name: 'Verstuur aanvraag' });
    await submit.dblclick();
    await expect(page).toHaveURL(/\/nl\/bedankt$/);
    expect(actionPosts).toBe(1);
  });
});

test.describe('contact form', () => {
  test('validates and confirms in English', async ({ page }) => {
    await page.goto('/en/contact');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('This field is required.').first()).toBeVisible();

    await page.getByLabel('Name', { exact: true }).fill('Jan Jansen');
    await page.getByLabel('Email address', { exact: true }).fill('jan@example.com');
    await page.getByLabel('Your message').fill('Please call me about my building in Berlin.');
    await page.getByRole('checkbox', { name: /privacy policy/ }).check();
    await waitForHumanDelay(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Thank you! We have received your message')).toBeVisible();
  });
});
