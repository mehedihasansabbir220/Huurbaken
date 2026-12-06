'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { Controller, useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Building, Building2, House, Loader2, Store } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from '@/i18n/navigation';
import { submitLead, type ActionState } from '@/lib/lead/actions';
import {
  CONTACT_PREFS,
  leadSchema,
  PROPERTY_TYPES,
  RENTAL_STATUS,
  TIMEFRAMES,
  type LeadFormValues,
  type LeadInput,
  type PropertyType,
} from '@/lib/lead/schema';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';
import { toFormData } from './toFormData';
import { ConsentCheckbox } from './ConsentCheckbox';
import { FormBanner } from './FormBanner';
import { FormField } from './FormField';
import { HoneypotField } from './HoneypotField';
import { PrivacyNote } from './PrivacyNote';

type FieldName = FieldPath<LeadFormValues>;

const STEPS = ['property', 'situation', 'contact'] as const;
const STEP_FIELDS: readonly (readonly FieldName[])[] = [
  ['propertyType', 'postcode', 'city', 'street', 'units', 'rentalStatus'],
  ['timeframe', 'message'],
  ['firstName', 'lastName', 'email', 'phone', 'preferredContact', 'consent'],
];

const TYPE_ICONS: Record<PropertyType, typeof House> = {
  apartment: Building2,
  house: House,
  multi_unit: Building,
  mixed_use: Store,
};

const idle: ActionState = { status: 'idle' };

const isPropertyType = (v: string | null): v is PropertyType =>
  v !== null && (PROPERTY_TYPES as readonly string[]).includes(v);

/** Card-style radio option (property type). */
const cardOption =
  'flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border bg-white p-4 shadow-sm transition-colors duration-150 hover:border-teal-600/60 has-[[data-state=checked]]:border-teal-600 has-[[data-state=checked]]:bg-teal-600/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring';
/** Pill-style radio option (short choices). */
const pillOption =
  'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border bg-white px-4 shadow-sm transition-colors duration-150 hover:border-teal-600/60 has-[[data-state=checked]]:border-teal-600 has-[[data-state=checked]]:bg-teal-600/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring';

export function LeadForm({ className }: { className?: string }) {
  const t = useTranslations('form');
  const locale = useLocale();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [state, setState] = useState<ActionState>(idle);
  const [pending, startTransition] = useTransition();

  const submittingRef = useRef(false);
  const startedAtRef = useRef(0);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const movedRef = useRef(false);

  const {
    control,
    register,
    handleSubmit,
    trigger,
    setValue,
    setError,
    formState: { errors },
  } = useForm<LeadFormValues, unknown, LeadInput>({
    resolver: zodResolver(leadSchema),
    mode: 'onTouched',
    defaultValues: {
      postcode: '',
      city: '',
      street: '',
      units: '1',
      message: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      preferredContact: 'phone',
      consent: false,
    },
  });

  // Client-only setup: real start time for the bot guard + prefill from the quick form.
  useEffect(() => {
    startedAtRef.current = Date.now();
    const query = new URLSearchParams(window.location.search);
    const type = query.get('type');
    if (isPropertyType(type)) setValue('propertyType', type);
    const postcode = query.get('postcode');
    if (postcode) setValue('postcode', postcode.slice(0, 8));
  }, [setValue]);

  // Move focus to the step heading when the step changes (not on first render).
  useEffect(() => {
    if (movedRef.current) headingRef.current?.focus();
  }, [step]);

  const goTo = (next: number) => {
    movedRef.current = true;
    setStep(next);
  };

  const nextStep = async () => {
    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true });
    if (valid) goTo(step + 1);
  };

  /** Calls the Server Action directly and handles its answer here (no effects needed). */
  const send = (values: LeadInput) => {
    if (submittingRef.current) return; // blocks double clicks before React re-renders
    submittingRef.current = true;
    const fd = toFormData(values, {
      locale,
      startedAt: String(startedAtRef.current),
      company_website: honeypotRef.current?.value ?? '',
    });
    startTransition(async () => {
      const result = await submitLead(idle, fd);
      setState(result);
      if (result.status === 'success') {
        router.push('/thank-you');
        return;
      }
      submittingRef.current = false;
      if (result.status === 'error' && result.fieldErrors) {
        const failed = Object.keys(result.fieldErrors);
        for (const [name, message] of Object.entries(result.fieldErrors)) {
          setError(name as FieldName, { message });
        }
        const first = STEP_FIELDS.findIndex((fields) => fields.some((f) => failed.includes(f)));
        if (first >= 0) goTo(first);
      }
    });
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (step < STEPS.length - 1) {
      e.preventDefault();
      void nextStep();
    } else {
      void handleSubmit(send)(e);
    }
  };

  const busy = pending || state.status === 'success';
  const err = (name: FieldName) => errors[name]?.message as string | undefined;
  const stepKey = STEPS[step];

  return (
    <div className={cn('rounded-panel bg-white p-6 shadow-lg ring-1 ring-mist md:p-10', className)}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-small font-medium text-stone-500">
          {t('stepOf', { current: step + 1, total: STEPS.length })}
        </p>
        <ol className="hidden gap-4 text-small sm:flex" aria-hidden>
          {STEPS.map((s, i) => (
            <li key={s} className={cn(i === step ? 'font-semibold text-navy-900' : 'text-stone-500')}>
              {t(`steps.${s}`)}
            </li>
          ))}
        </ol>
      </div>
      <Progress value={((step + 1) / STEPS.length) * 100} className="mt-3 h-1.5 bg-mist" aria-hidden />

      <form noValidate onSubmit={onSubmit} className="relative mt-8">
        <HoneypotField inputRef={honeypotRef} />
        <h2 ref={headingRef} tabIndex={-1} className="text-h3 outline-none">
          {t(`steps.${stepKey}`)}
        </h2>
        <p className="mt-1 text-stone-500">{t(`stepIntro.${stepKey}`)}</p>

        {state.status === 'error' && state.formError && (
          <FormBanner className="mt-6">{t(`banner.${state.formError}`, { phone: site.phone })}</FormBanner>
        )}

        <div className="mt-8 flex flex-col gap-6">
          {step === 0 && (
            <>
              <FormField id="propertyType" as="group" label={t('fields.propertyType.label')} error={err('propertyType')}>
                {(c) => (
                  <Controller
                    control={control}
                    name="propertyType"
                    render={({ field }) => (
                      <RadioGroup
                        value={(field.value as string) ?? ''}
                        onValueChange={field.onChange}
                        aria-labelledby="propertyType-label"
                        aria-describedby={c['aria-describedby']}
                        aria-invalid={c['aria-invalid']}
                        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                      >
                        {PROPERTY_TYPES.map((type, i) => {
                          const Icon = TYPE_ICONS[type];
                          return (
                            <label key={type} htmlFor={`propertyType-${type}`} className={cardOption}>
                              <RadioGroupItem
                                id={`propertyType-${type}`}
                                value={type}
                                ref={i === 0 ? field.ref : undefined}
                              />
                              <Icon aria-hidden className="size-6 shrink-0 text-teal-600" />
                              <span className="font-medium text-navy-900">{t(`options.propertyType.${type}`)}</span>
                            </label>
                          );
                        })}
                      </RadioGroup>
                    )}
                  />
                )}
              </FormField>

              <div className="grid gap-6 sm:grid-cols-2">
                <FormField id="postcode" label={t('fields.postcode.label')} error={err('postcode')}>
                  {(c) => (
                    <Input
                      {...register('postcode')}
                      {...c}
                      autoComplete="postal-code"
                      placeholder={t('fields.postcode.placeholder')}
                      maxLength={8}
                    />
                  )}
                </FormField>
                <FormField id="city" label={t('fields.city.label')} error={err('city')}>
                  {(c) => <Input {...register('city')} {...c} autoComplete="address-level2" />}
                </FormField>
              </div>

              <FormField id="street" label={t('fields.street.label')} hint={t('fields.street.hint')} error={err('street')}>
                {(c) => <Input {...register('street')} {...c} autoComplete="street-address" />}
              </FormField>

              <FormField id="units" label={t('fields.units.label')} hint={t('fields.units.hint')} error={err('units')}>
                {(c) => (
                  <Input {...register('units')} {...c} type="number" inputMode="numeric" min={1} max={500} className="max-w-40" />
                )}
              </FormField>

              <FormField id="rentalStatus" as="group" label={t('fields.rentalStatus.label')} error={err('rentalStatus')}>
                {(c) => (
                  <Controller
                    control={control}
                    name="rentalStatus"
                    render={({ field }) => (
                      <RadioGroup
                        value={(field.value as string) ?? ''}
                        onValueChange={field.onChange}
                        aria-labelledby="rentalStatus-label"
                        aria-describedby={c['aria-describedby']}
                        aria-invalid={c['aria-invalid']}
                        className="flex flex-wrap gap-3"
                      >
                        {RENTAL_STATUS.map((status, i) => (
                          <label key={status} htmlFor={`rentalStatus-${status}`} className={pillOption}>
                            <RadioGroupItem
                              id={`rentalStatus-${status}`}
                              value={status}
                              ref={i === 0 ? field.ref : undefined}
                            />
                            <span className="font-medium text-navy-900">{t(`options.rentalStatus.${status}`)}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    )}
                  />
                )}
              </FormField>
            </>
          )}

          {step === 1 && (
            <>
              <FormField id="timeframe" label={t('fields.timeframe.label')} error={err('timeframe')}>
                {(c) => (
                  <Controller
                    control={control}
                    name="timeframe"
                    render={({ field }) => (
                      <Select value={(field.value as string) ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger ref={field.ref} {...c} className="sm:max-w-sm">
                          <SelectValue placeholder={t('fields.timeframe.placeholder')} />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {TIMEFRAMES.map((tf) => (
                            <SelectItem key={tf} value={tf} className="py-2.5 text-base">
                              {t(`options.timeframe.${tf}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
              </FormField>
              <FormField id="message" label={t('fields.message.label')} hint={t('fields.message.hint')} error={err('message')}>
                {(c) => (
                  <Textarea {...register('message')} {...c} maxLength={1000} placeholder={t('fields.message.placeholder')} />
                )}
              </FormField>
            </>
          )}

          {step === 2 && (
            <>
              <FormField id="firstName" label={t('fields.firstName.label')} error={err('firstName')}>
                {(c) => <Input {...register('firstName')} {...c} autoComplete="given-name" />}
              </FormField>
              <FormField id="lastName" label={t('fields.lastName.label')} error={err('lastName')}>
                {(c) => <Input {...register('lastName')} {...c} autoComplete="family-name" />}
              </FormField>
              <FormField id="email" label={t('fields.email.label')} error={err('email')}>
                {(c) => <Input {...register('email')} {...c} type="email" autoComplete="email" inputMode="email" />}
              </FormField>
              <FormField id="phone" label={t('fields.phone.label')} hint={t('fields.phone.hint')} error={err('phone')}>
                {(c) => <Input {...register('phone')} {...c} type="tel" autoComplete="tel" inputMode="tel" />}
              </FormField>
              <FormField id="preferredContact" as="group" label={t('fields.preferredContact.label')} error={err('preferredContact')}>
                {(c) => (
                  <Controller
                    control={control}
                    name="preferredContact"
                    render={({ field }) => (
                      <RadioGroup
                        value={(field.value as string) ?? ''}
                        onValueChange={field.onChange}
                        aria-labelledby="preferredContact-label"
                        aria-describedby={c['aria-describedby']}
                        className="flex flex-wrap gap-3"
                      >
                        {CONTACT_PREFS.map((pref, i) => (
                          <label key={pref} htmlFor={`preferredContact-${pref}`} className={pillOption}>
                            <RadioGroupItem
                              id={`preferredContact-${pref}`}
                              value={pref}
                              ref={i === 0 ? field.ref : undefined}
                            />
                            <span className="font-medium text-navy-900">{t(`options.preferredContact.${pref}`)}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    )}
                  />
                )}
              </FormField>
              <Controller
                control={control}
                name="consent"
                render={({ field }) => (
                  <ConsentCheckbox
                    checked={field.value === true}
                    onCheckedChange={field.onChange}
                    inputRef={field.ref}
                    error={err('consent')}
                  />
                )}
              />
            </>
          )}
        </div>

        <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {step > 0 ? (
            <Button type="button" variant="ghost" size="lg" onClick={() => goTo(step - 1)} disabled={busy}>
              <ArrowLeft />
              {t('actions.back')}
            </Button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <Button type="submit" size="xl" className="w-full sm:w-auto">
              {t('actions.next')}
              <ArrowRight className="transition-transform duration-150 group-hover/button:translate-x-0.5" />
            </Button>
          ) : (
            <Button type="submit" size="xl" className="w-full sm:w-auto" disabled={busy} aria-disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="animate-spin" />
                  {t('actions.sending')}
                </>
              ) : (
                <>
                  {t('actions.submit')}
                  <ArrowRight className="transition-transform duration-150 group-hover/button:translate-x-0.5" />
                </>
              )}
            </Button>
          )}
        </div>
        <PrivacyNote className="mt-5 sm:justify-end" />
      </form>
    </div>
  );
}
