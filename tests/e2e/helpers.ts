import { expect, type Page } from '@playwright/test';

/** The server rejects submits made < 3 s after render (bot guard), so tests wait that long. */
export async function waitForHumanDelay(page: Page) {
  const elapsed = await page.evaluate(() => performance.now());
  if (elapsed < 3300) await page.waitForTimeout(3300 - elapsed);
}

type Copy = {
  house: string;
  postcode: string;
  city: string;
  units: string;
  rented: string;
  next: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  byPhone: string;
  consent: RegExp;
  submit: string;
};

export const copy: Record<'nl' | 'en', Copy> = {
  nl: {
    house: 'Eengezinswoning',
    postcode: 'Postcode',
    city: 'Plaats',
    units: 'Aantal wooneenheden',
    rented: 'Volledig verhuurd',
    next: 'Volgende stap',
    firstName: 'Voornaam',
    lastName: 'Achternaam',
    email: 'E-mailadres',
    phone: 'Telefoonnummer',
    byPhone: 'Telefonisch',
    consent: /privacyverklaring/,
    submit: 'Verstuur aanvraag',
  },
  en: {
    house: 'House',
    postcode: 'Postcode',
    city: 'City',
    units: 'Number of residential units',
    rented: 'Fully rented',
    next: 'Next step',
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email address',
    phone: 'Phone number',
    byPhone: 'By phone',
    consent: /privacy policy/,
    submit: 'Send request',
  },
};

/**
 * Fills all three steps without mouse clicks: focus + keyboard only.
 * Leaves the page on step 3 with everything filled, ready to submit.
 */
export async function fillLeadByKeyboard(page: Page, locale: 'nl' | 'en') {
  const c = copy[locale];
  // Step 1
  await page.getByRole('radio', { name: c.house, exact: true }).focus();
  await page.keyboard.press('Space');
  await page.getByLabel(c.postcode, { exact: true }).focus();
  await page.keyboard.type('1234 AB');
  await page.getByLabel(c.city, { exact: true }).focus();
  await page.keyboard.type('Utrecht');
  await page.getByLabel(c.units).focus();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('2');
  await page.getByRole('radio', { name: c.rented, exact: true }).focus();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: c.next }).focus();
  await page.keyboard.press('Enter');
  // Step 2 (optional) → next
  await expect(page.getByRole('button', { name: c.next })).toBeVisible();
  await page.getByRole('button', { name: c.next }).focus();
  await page.keyboard.press('Enter');
  // Step 3
  await page.getByLabel(c.firstName, { exact: true }).focus();
  await page.keyboard.type('Anna');
  await page.getByLabel(c.lastName, { exact: true }).focus();
  await page.keyboard.type('de Vries');
  await page.getByLabel(c.email, { exact: true }).focus();
  await page.keyboard.type('anna@example.com');
  await page.getByLabel(c.phone, { exact: true }).focus();
  await page.keyboard.type('06-12345678');
  await page.getByRole('radio', { name: c.byPhone, exact: true }).focus();
  await page.keyboard.press('Space');
  await page.getByRole('checkbox', { name: c.consent }).focus();
  await page.keyboard.press('Space');
}
