'use server';

import { headers } from 'next/headers';
import type { z } from 'zod';
import { checkGuard } from './guard';
import { getNotifier, type LeadEvent } from './notifier';
import { contactSchema, leadSchema } from './schema';

export type ActionState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; fieldErrors?: Record<string, string>; formError?: 'rate_limited' | 'server' };

const HONEYPOT = 'company_website';

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
}

function firstErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    out[key] ??= issue.message;
  }
  return out;
}

async function handle<S extends typeof leadSchema | typeof contactSchema>(
  kind: LeadEvent['kind'],
  schema: S,
  formData: FormData,
): Promise<ActionState> {
  const raw = Object.fromEntries(formData.entries());
  const locale = raw.locale === 'en' ? 'en' : 'nl';

  const guard = checkGuard({
    honeypot: String(raw[HONEYPOT] ?? ''),
    startedAt: Number(raw.startedAt),
    ip: await clientIp(),
    // Only the e2e test servers raise this (all test submits share one IP); production uses the default of 5.
    limit: Number(process.env.LEAD_RATE_LIMIT) || undefined,
  });
  if (!guard.ok) {
    // Bots get a fake success so they learn nothing; real users only ever hit the rate limit.
    return guard.reason === 'rate_limited' ? { status: 'error', formError: 'rate_limited' } : { status: 'success' };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { status: 'error', fieldErrors: firstErrors(parsed.error) };

  try {
    await getNotifier().notify({ kind, locale, data: parsed.data } as LeadEvent);
  } catch (err) {
    console.error('[lead] notify failed', err);
    return { status: 'error', formError: 'server' };
  }
  return { status: 'success' };
}

export async function submitLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle('lead', leadSchema, formData);
}

export async function submitContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle('contact', contactSchema, formData);
}
