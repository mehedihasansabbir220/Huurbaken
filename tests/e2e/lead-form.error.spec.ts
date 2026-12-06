import { expect, test } from '@playwright/test';
import { fillLeadByKeyboard, waitForHumanDelay } from './helpers';

// Runs against a server started with FORCE_NOTIFIER_ERROR=1 (see playwright.config.ts).
test('when delivery fails the user sees an error and keeps every value (Review Focus #1)', async ({ page }) => {
  await page.goto('/nl/aanbod-aanvragen');
  await fillLeadByKeyboard(page, 'nl');
  await waitForHumanDelay(page);
  await page.getByRole('button', { name: 'Verstuur aanvraag' }).click();

  await expect(page.getByRole('alert').filter({ hasText: 'Er ging iets mis bij het versturen' })).toBeVisible();
  await expect(page).toHaveURL(/\/nl\/aanbod-aanvragen$/);
  await expect(page.getByLabel('E-mailadres', { exact: true })).toHaveValue('anna@example.com');
  await expect(page.getByRole('button', { name: 'Verstuur aanvraag' })).toBeEnabled();
});
