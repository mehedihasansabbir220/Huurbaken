'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { submitContact, type ActionState } from '@/lib/lead/actions';
import { contactSchema, type ContactFormValues, type ContactInput } from '@/lib/lead/schema';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';
import { toFormData } from './toFormData';
import { ConsentCheckbox } from './ConsentCheckbox';
import { FormBanner } from './FormBanner';
import { FormField } from './FormField';
import { HoneypotField } from './HoneypotField';

const idle: ActionState = { status: 'idle' };

export function ContactForm({ className }: { className?: string }) {
  const t = useTranslations('form');
  const locale = useLocale();
  const [state, setState] = useState<ActionState>(idle);
  const [pending, startTransition] = useTransition();
  const submittingRef = useRef(false);
  const startedAtRef = useRef(0);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContactFormValues, unknown, ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', phone: '', message: '', consent: false },
  });

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const send = (values: ContactInput) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    const fd = toFormData(values, {
      locale,
      startedAt: String(startedAtRef.current),
      company_website: honeypotRef.current?.value ?? '',
    });
    startTransition(async () => {
      const result = await submitContact(idle, fd);
      submittingRef.current = false;
      setState(result);
      if (result.status === 'success') {
        reset();
        startedAtRef.current = Date.now();
      } else if (result.status === 'error' && result.fieldErrors) {
        for (const [name, message] of Object.entries(result.fieldErrors)) {
          setError(name as keyof ContactFormValues, { message });
        }
      }
    });
  };

  const err = (name: keyof ContactFormValues) => errors[name]?.message as string | undefined;

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(send)(e)} className={cn('relative flex flex-col gap-6', className)}>
      <HoneypotField inputRef={honeypotRef} />

      {state.status === 'success' && (
        <div role="status" className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/5 p-4 text-small text-success">
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p>{t('contactSent')}</p>
        </div>
      )}
      {state.status === 'error' && state.formError && (
        <FormBanner>{t(`banner.${state.formError}`, { phone: site.phone })}</FormBanner>
      )}

      <FormField id="contact-name" label={t('fields.name.label')} error={err('name')}>
        {(c) => <Input {...register('name')} {...c} autoComplete="name" />}
      </FormField>
      <FormField id="contact-email" label={t('fields.email.label')} error={err('email')}>
        {(c) => <Input {...register('email')} {...c} type="email" autoComplete="email" inputMode="email" />}
      </FormField>
      <FormField id="contact-phone" label={t('fields.contactPhone.label')} hint={t('fields.contactPhone.hint')} error={err('phone')}>
        {(c) => <Input {...register('phone')} {...c} type="tel" autoComplete="tel" inputMode="tel" />}
      </FormField>
      <FormField id="contact-message" label={t('fields.contactMessage.label')} error={err('message')}>
        {(c) => <Textarea {...register('message')} {...c} maxLength={1000} />}
      </FormField>
      <Controller
        control={control}
        name="consent"
        render={({ field }) => (
          <ConsentCheckbox
            id="contact-consent"
            checked={field.value === true}
            onCheckedChange={field.onChange}
            inputRef={field.ref}
            error={err('consent')}
          />
        )}
      />
      <Button type="submit" size="xl" className="w-full sm:w-auto sm:self-start" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Send />}
        {pending ? t('actions.sending') : t('actions.sendMessage')}
      </Button>
    </form>
  );
}
