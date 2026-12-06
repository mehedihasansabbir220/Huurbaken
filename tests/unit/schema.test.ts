import { describe, expect, test } from 'vitest';
import { contactSchema, leadSchema, propertyStepSchema, contactStepSchema } from '@/lib/lead/schema';

const validLead = {
  propertyType: 'house',
  postcode: '1234 AB',
  city: 'Utrecht',
  street: '',
  units: '1',
  rentalStatus: 'rented',
  timeframe: '3m',
  message: '',
  firstName: 'Anna',
  lastName: 'de Vries',
  email: 'anna@example.com',
  phone: '+31 6 12345678',
  preferredContact: 'phone',
  consent: 'on',
};

/** Message of the first issue on `field`, or undefined when the field is valid. */
function issueFor(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) {
  return result.error?.issues.find((i) => i.path[0] === field)?.message;
}

describe('leadSchema', () => {
  test('accepts a complete valid lead and coerces types', () => {
    const r = leadSchema.safeParse(validLead);
    expect(r.success).toBe(true);
    expect(r.data?.units).toBe(1);
    expect(r.data?.consent).toBe(true);
  });

  // Review Focus #2: Dutch and German postcodes.
  test.each(['1234 AB', '1234ab', '10115', ' 1234AB '])('postcode %j is valid', (postcode) => {
    expect(issueFor(propertyStepSchema.safeParse({ ...validLead, postcode }), 'postcode')).toBeUndefined();
  });

  test.each(['123', 'ABCD 12', '', '123456'])('postcode %j → errors.postcode', (postcode) => {
    expect(issueFor(propertyStepSchema.safeParse({ ...validLead, postcode }), 'postcode')).toBe('errors.postcode');
  });

  // Review Focus #5: NL / DE phone formats.
  test.each(['+31 6 12345678', '06-12345678', '+49 30 1234567', '(030) 1234 5678'])('phone %j is valid', (phone) => {
    expect(issueFor(contactStepSchema.safeParse({ ...validLead, phone }), 'phone')).toBeUndefined();
  });

  test.each(['abc123', '1234567', '', '+31 6 1234 5678 9999 99'])('phone %j → errors.phone', (phone) => {
    expect(issueFor(contactStepSchema.safeParse({ ...validLead, phone }), 'phone')).toBe('errors.phone');
  });

  test('missing consent → errors.consent', () => {
    const noConsent: Partial<typeof validLead> = { ...validLead };
    delete noConsent.consent;
    expect(issueFor(leadSchema.safeParse(noConsent), 'consent')).toBe('errors.consent');
  });

  test.each(['0', '501', 'abc'])('units %j → errors.units', (units) => {
    expect(issueFor(leadSchema.safeParse({ ...validLead, units }), 'units')).toBe('errors.units');
  });

  test('invalid email → errors.email', () => {
    expect(issueFor(leadSchema.safeParse({ ...validLead, email: 'anna@' }), 'email')).toBe('errors.email');
  });

  test('unknown property type → errors.propertyType', () => {
    expect(issueFor(leadSchema.safeParse({ ...validLead, propertyType: 'castle' }), 'propertyType')).toBe(
      'errors.propertyType',
    );
  });

  test('empty first name → errors.required', () => {
    expect(issueFor(leadSchema.safeParse({ ...validLead, firstName: '  ' }), 'firstName')).toBe('errors.required');
  });

  test('optional fields may be empty strings (as sent by FormData)', () => {
    const r = leadSchema.safeParse({ ...validLead, street: '', timeframe: '', message: '' });
    expect(r.success).toBe(true);
    expect(r.data?.timeframe).toBeUndefined();
  });

  test('message longer than 1000 chars → errors.messageTooLong', () => {
    expect(issueFor(leadSchema.safeParse({ ...validLead, message: 'x'.repeat(1001) }), 'message')).toBe(
      'errors.messageTooLong',
    );
  });
});

describe('contactSchema', () => {
  const valid = { name: 'Jan Jansen', email: 'jan@example.com', phone: '', message: 'Graag een belletje.', consent: 'on' };

  test('accepts a valid contact message with empty optional phone', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  test('message shorter than 10 chars → errors.messageTooShort', () => {
    expect(issueFor(contactSchema.safeParse({ ...valid, message: 'Hoi' }), 'message')).toBe('errors.messageTooShort');
  });

  test('an invalid optional phone is still rejected', () => {
    expect(issueFor(contactSchema.safeParse({ ...valid, phone: 'abc' }), 'phone')).toBe('errors.phone');
  });
});
