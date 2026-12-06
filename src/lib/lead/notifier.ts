import { Resend } from 'resend';
import type { ContactInput, LeadInput } from './schema';

export type LeadEvent =
  | { kind: 'lead'; locale: 'nl' | 'en'; data: LeadInput }
  | { kind: 'contact'; locale: 'nl' | 'en'; data: ContactInput };

/** Delivers a lead somewhere. Must throw on failure so the form can show an error. */
export interface LeadNotifier {
  notify(event: LeadEvent): Promise<void>;
}

/** Plain-text email: one "field: value" line per filled field. */
export function formatLeadEmail(event: LeadEvent): { subject: string; text: string } {
  const subject =
    event.kind === 'lead'
      ? `New lead: ${event.data.propertyType} in ${event.data.city} (${event.data.postcode})`
      : `New contact message from ${event.data.name}`;
  const lines = Object.entries(event.data)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}: ${String(v)}`);
  lines.push(`locale: ${event.locale}`, `received: ${new Date().toISOString()}`);
  return { subject, text: lines.join('\n') };
}

/** Fallback when no email provider is configured: the lead shows up in the hosting function logs. */
export class ConsoleNotifier implements LeadNotifier {
  async notify(event: LeadEvent) {
    console.info('[lead]', JSON.stringify(event));
  }
}

export class ResendNotifier implements LeadNotifier {
  private client: Resend;
  constructor(
    apiKey: string,
    private to: string,
    private from: string,
  ) {
    this.client = new Resend(apiKey);
  }

  async notify(event: LeadEvent) {
    const { subject, text } = formatLeadEmail(event);
    const { error } = await this.client.emails.send({
      from: this.from,
      to: this.to,
      subject,
      text,
      replyTo: event.data.email,
    });
    if (error) throw new Error(`Resend failed: ${error.message}`);
  }
}

/** Test-only: simulates a provider outage (e2e for the "keep the user's data" path). */
export class FailingNotifier implements LeadNotifier {
  async notify(event: LeadEvent): Promise<void> {
    throw new Error(`Forced notifier failure (FORCE_NOTIFIER_ERROR=1) for ${event.kind}`);
  }
}

export function getNotifier(env: NodeJS.ProcessEnv = process.env): LeadNotifier {
  if (env.FORCE_NOTIFIER_ERROR === '1') return new FailingNotifier();
  // Explicit opt-out for test servers: Next's .env loading would otherwise bring back the real key.
  if (env.LEAD_NOTIFIER === 'console') return new ConsoleNotifier();
  if (env.RESEND_API_KEY) {
    return new ResendNotifier(
      env.RESEND_API_KEY,
      env.LEAD_NOTIFY_EMAIL || 'delivered@resend.dev',
      env.LEAD_FROM_EMAIL || 'Huurbaken <onboarding@resend.dev>',
    );
  }
  return new ConsoleNotifier();
}
