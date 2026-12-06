'use client';

import { useTranslations } from 'next-intl';
import { AlertCircle } from 'lucide-react';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';

export type ControlProps = {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
};

type Props = {
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  /** Zod message key, e.g. 'errors.postcode' → t('form.errors.postcode'). */
  error?: string;
  /** Render a label element (inputs) or a legend-like heading (radio groups). */
  as?: 'label' | 'group';
  className?: string;
  children: (control: ControlProps) => React.ReactNode;
};

/**
 * Label above, hint below, error with icon (design system §6). Wires up
 * aria-describedby (hint + error) and aria-invalid for the control it renders.
 */
export function FormField({ id, label, hint, error, as = 'label', className, children }: Props) {
  const t = useTranslations('form');
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <Field className={cn('gap-2', className)} data-invalid={error ? true : undefined}>
      {as === 'label' ? (
        <FieldLabel htmlFor={id} className="text-label text-navy-900">
          {label}
        </FieldLabel>
      ) : (
        <div id={`${id}-label`} className="text-label font-medium text-navy-900">
          {label}
        </div>
      )}
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && (
        <FieldDescription id={hintId} className="text-small text-stone-500">
          {hint}
        </FieldDescription>
      )}
      {error && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-small text-destructive">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t(error as 'errors.required')}
        </p>
      )}
    </Field>
  );
}
