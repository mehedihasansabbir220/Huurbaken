import { beforeEach, describe, expect, test, vi } from 'vitest';

const notify = vi.fn();
vi.mock('@/lib/lead/notifier', () => ({ getNotifier: () => ({ notify }) }));
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }),
}));

const { submitLead, submitContact } = await import('@/lib/lead/actions');
const { __resetGuard } = await import('@/lib/lead/guard');

const idle = { status: 'idle' } as const;

function leadForm(overrides: Record<string, string> = {}) {
  const fd = new FormData();
  const fields: Record<string, string> = {
    locale: 'nl',
    startedAt: String(Date.now() - 10_000),
    company_website: '',
    propertyType: 'multi_unit',
    postcode: '10115',
    city: 'Berlin',
    units: '6',
    rentalStatus: 'partly',
    timeframe: 'asap',
    firstName: 'Lena',
    lastName: 'Schmidt',
    email: 'lena@example.com',
    phone: '+49 30 1234567',
    preferredContact: 'email',
    consent: 'on',
    ...overrides,
  };
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

describe('submitLead', () => {
  beforeEach(() => {
    notify.mockReset();
    notify.mockResolvedValue(undefined);
    __resetGuard();
  });

  test('valid lead → success and exactly one notification', async () => {
    expect(await submitLead(idle, leadForm())).toEqual({ status: 'success' });
    expect(notify).toHaveBeenCalledTimes(1);
    const event = notify.mock.calls[0][0];
    expect(event.kind).toBe('lead');
    expect(event.locale).toBe('nl');
    expect(event.data).toMatchObject({ propertyType: 'multi_unit', units: 6, email: 'lena@example.com', consent: true });
  });

  test('locale comes from the form and falls back to nl', async () => {
    await submitLead(idle, leadForm({ locale: 'en' }));
    await submitLead(idle, leadForm({ locale: 'fr' }));
    expect(notify.mock.calls.map((c) => c[0].locale)).toEqual(['en', 'nl']);
  });

  test('invalid email → field error key, no notification', async () => {
    const r = await submitLead(idle, leadForm({ email: 'lena@' }));
    expect(r).toMatchObject({ status: 'error', fieldErrors: { email: 'errors.email' } });
    expect(notify).not.toHaveBeenCalled();
  });

  test('notifier failure → formError server (Review Focus #1)', async () => {
    notify.mockRejectedValueOnce(new Error('resend down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await submitLead(idle, leadForm())).toEqual({ status: 'error', formError: 'server' });
  });

  test('filled honeypot → fake success, no notification', async () => {
    expect(await submitLead(idle, leadForm({ company_website: 'http://spam' }))).toEqual({ status: 'success' });
    expect(notify).not.toHaveBeenCalled();
  });

  test('submit faster than 3s → fake success, no notification', async () => {
    expect(await submitLead(idle, leadForm({ startedAt: String(Date.now()) }))).toEqual({ status: 'success' });
    expect(notify).not.toHaveBeenCalled();
  });

  test('LEAD_RATE_LIMIT env raises the limit (used by the e2e servers)', async () => {
    vi.stubEnv('LEAD_RATE_LIMIT', '7');
    for (let i = 0; i < 7; i++) expect(await submitLead(idle, leadForm())).toEqual({ status: 'success' });
    expect(await submitLead(idle, leadForm())).toEqual({ status: 'error', formError: 'rate_limited' });
    vi.unstubAllEnvs();
  });

  test('6th submit from the same IP → formError rate_limited', async () => {
    for (let i = 0; i < 5; i++) await submitLead(idle, leadForm());
    expect(await submitLead(idle, leadForm())).toEqual({ status: 'error', formError: 'rate_limited' });
    expect(notify).toHaveBeenCalledTimes(5);
  });
});

describe('submitContact', () => {
  beforeEach(() => {
    notify.mockReset();
    notify.mockResolvedValue(undefined);
    __resetGuard();
  });

  function contactForm(overrides: Record<string, string> = {}) {
    const fd = new FormData();
    const fields: Record<string, string> = {
      locale: 'en',
      startedAt: String(Date.now() - 10_000),
      company_website: '',
      name: 'Jan Jansen',
      email: 'jan@example.com',
      phone: '',
      message: 'Please call me about my building.',
      consent: 'on',
      ...overrides,
    };
    for (const [k, v] of Object.entries(fields)) fd.set(k, v);
    return fd;
  }

  test('valid message → success with kind contact', async () => {
    expect(await submitContact(idle, contactForm())).toEqual({ status: 'success' });
    expect(notify.mock.calls[0][0]).toMatchObject({ kind: 'contact', locale: 'en', data: { name: 'Jan Jansen' } });
  });

  test('missing consent → errors.consent', async () => {
    const fd = contactForm();
    fd.delete('consent');
    expect(await submitContact(idle, fd)).toMatchObject({ status: 'error', fieldErrors: { consent: 'errors.consent' } });
  });
});
