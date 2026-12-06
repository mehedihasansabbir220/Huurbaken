'use client';

import { useTranslations } from 'next-intl';
import { AlertCircle } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from '@/i18n/navigation';

type Props = {
  id?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  inputRef?: React.Ref<HTMLButtonElement>;
  /** Zod message key, e.g. 'errors.consent'. */
  error?: string;
};

/** GDPR consent checkbox with a link to the privacy policy. */
export function ConsentCheckbox({ id = 'consent', checked, onCheckedChange, inputRef, error }: Props) {
  const t = useTranslations('form');
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          ref={inputRef}
          checked={checked}
          onCheckedChange={(v) => onCheckedChange(v === true)}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5"
        />
        <label htmlFor={id} className="text-small text-ink-900">
          {t.rich('consent', {
            link: (chunks) => (
              <Link href="/privacy" target="_blank" className="link-inline">
                {chunks}
              </Link>
            ),
          })}
        </label>
      </div>
      {error && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-small text-destructive">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t(error as 'errors.consent')}
        </p>
      )}
    </div>
  );
}
