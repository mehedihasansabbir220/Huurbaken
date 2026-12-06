import { z } from 'zod';

/*
 * One schema for client (React Hook Form) and server (Server Action).
 * Error messages are i18n keys under `form.*`, e.g. 'errors.postcode' → t('form.errors.postcode').
 * Inputs may arrive as raw FormData strings, so values are trimmed/coerced here.
 */

export const PROPERTY_TYPES = ['apartment', 'house', 'multi_unit', 'mixed_use'] as const;
export const RENTAL_STATUS = ['rented', 'partly', 'vacant'] as const;
export const TIMEFRAMES = ['asap', '3m', '6m_plus', 'exploring'] as const;
export const CONTACT_PREFS = ['phone', 'email'] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

const trim = (v: unknown) => (typeof v === 'string' ? v.trim() : v);
const emptyToUndefined = (v: unknown) => {
  const t = trim(v);
  return t === '' || t === null ? undefined : t;
};

const required = (max: number) =>
  z.preprocess(trim, z.string({ error: 'errors.required' }).min(1, { error: 'errors.required' }).max(max, { error: 'errors.tooLong' }));

const optionalText = (max: number, error = 'errors.tooLong') =>
  z.preprocess(emptyToUndefined, z.string().max(max, { error }).optional());

/** NL "1234 AB" (space optional, any case) or DE "10115". */
const POSTCODE = /^(\d{4}\s?[a-zA-Z]{2}|\d{5})$/;
const postcode = z.preprocess(trim, z.string({ error: 'errors.postcode' }).regex(POSTCODE, { error: 'errors.postcode' }));

/** 8–15 digits after removing spaces, dashes, dots, brackets; optional leading +. */
export const isValidPhone = (v: string) => /^\+?\d{8,15}$/.test(v.replace(/[\s\-().\/]/g, ''));
const phone = z.preprocess(trim, z.string({ error: 'errors.phone' }).refine(isValidPhone, { error: 'errors.phone' }));

const email = z.preprocess(trim, z.email({ error: 'errors.email' }));

/** Checkbox: FormData sends 'on'; RHF sends true. Anything else is "not given". */
const consent = z.preprocess((v) => v === true || v === 'on' || v === 'true', z.literal(true, { error: 'errors.consent' }));

const units = z.coerce
  .number({ error: 'errors.units' })
  .int({ error: 'errors.units' })
  .min(1, { error: 'errors.units' })
  .max(500, { error: 'errors.units' });

export const propertyStepSchema = z.object({
  propertyType: z.enum(PROPERTY_TYPES, { error: 'errors.propertyType' }),
  postcode,
  city: required(80),
  street: optionalText(120),
  units,
  rentalStatus: z.enum(RENTAL_STATUS, { error: 'errors.rentalStatus' }),
});

export const situationStepSchema = z.object({
  timeframe: z.preprocess(emptyToUndefined, z.enum(TIMEFRAMES, { error: 'errors.required' }).optional()),
  message: optionalText(1000, 'errors.messageTooLong'),
});

export const contactStepSchema = z.object({
  firstName: required(60),
  lastName: required(80),
  email,
  phone,
  preferredContact: z.enum(CONTACT_PREFS, { error: 'errors.required' }),
  consent,
});

/** Zod 4: `.merge()` is deprecated; `.extend(shape)` is the equivalent. */
export const leadSchema = propertyStepSchema.extend(situationStepSchema.shape).extend(contactStepSchema.shape);
export type LeadInput = z.infer<typeof leadSchema>;
/** Shape of the form values before parsing (what React Hook Form holds). */
export type LeadFormValues = z.input<typeof leadSchema>;

export const LEAD_STEPS = [propertyStepSchema, situationStepSchema, contactStepSchema] as const;

export const contactSchema = z.object({
  name: required(120),
  email,
  phone: z.preprocess(
    emptyToUndefined,
    z.string().refine(isValidPhone, { error: 'errors.phone' }).optional(),
  ),
  message: z.preprocess(
    trim,
    z
      .string({ error: 'errors.messageTooShort' })
      .min(10, { error: 'errors.messageTooShort' })
      .max(1000, { error: 'errors.messageTooLong' }),
  ),
  consent,
});
export type ContactInput = z.infer<typeof contactSchema>;
export type ContactFormValues = z.input<typeof contactSchema>;
