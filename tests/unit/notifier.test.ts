import { describe, expect, test, vi } from 'vitest';
import { ConsoleNotifier, FailingNotifier, ResendNotifier, formatLeadEmail, getNotifier } from '@/lib/lead/notifier';
import type { LeadEvent } from '@/lib/lead/notifier';

const event: LeadEvent = {
  kind: 'lead',
  locale: 'en',
  data: {
    propertyType: 'house',
    postcode: '1234 AB',
    city: 'Utrecht',
    street: undefined,
    units: 1,
    rentalStatus: 'rented',
    timeframe: undefined,
    message: 'Tenant has lived there 8 years.',
    firstName: 'Anna',
    lastName: 'de Vries',
    email: 'anna@example.com',
    phone: '+31 6 12345678',
    preferredContact: 'phone',
    consent: true,
  },
};

/** Next types ProcessEnv with a required NODE_ENV; tests only care about our variables. */
const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

describe('getNotifier', () => {
  test('no Resend key → console notifier', () => {
    expect(getNotifier(env({}))).toBeInstanceOf(ConsoleNotifier);
  });

  test('Resend key → Resend notifier', () => {
    expect(getNotifier(env({ RESEND_API_KEY: 're_test', LEAD_NOTIFY_EMAIL: 'x@y.z' }))).toBeInstanceOf(
      ResendNotifier,
    );
  });

  test('LEAD_NOTIFIER=console never emails, even with a Resend key in .env (e2e servers)', () => {
    expect(getNotifier(env({ LEAD_NOTIFIER: 'console', RESEND_API_KEY: 're_live' }))).toBeInstanceOf(ConsoleNotifier);
  });

  test('FORCE_NOTIFIER_ERROR=1 wins over everything (e2e error path)', () => {
    expect(getNotifier(env({ FORCE_NOTIFIER_ERROR: '1', RESEND_API_KEY: 're_test' }))).toBeInstanceOf(
      FailingNotifier,
    );
  });
});

describe('notifiers', () => {
  test('console notifier logs one [lead] line with the data', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    await new ConsoleNotifier().notify(event);
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0][0]).toBe('[lead]');
    expect(info.mock.calls[0][1]).toContain('anna@example.com');
  });

  test('failing notifier rejects', async () => {
    await expect(new FailingNotifier().notify(event)).rejects.toThrow();
  });
});

describe('formatLeadEmail', () => {
  test('subject names kind, city and type; body lists every filled field', () => {
    const { subject, text } = formatLeadEmail(event);
    expect(subject).toBe('New lead: house in Utrecht (1234 AB)');
    expect(text).toContain('email: anna@example.com');
    expect(text).toContain('message: Tenant has lived there 8 years.');
    expect(text).toContain('locale: en');
    expect(text).not.toContain('street:');
  });

  test('contact messages get their own subject', () => {
    const { subject } = formatLeadEmail({
      kind: 'contact',
      locale: 'nl',
      data: { name: 'Jan', email: 'jan@example.com', phone: undefined, message: 'Bel me even terug.', consent: true },
    });
    expect(subject).toBe('New contact message from Jan');
  });
});
