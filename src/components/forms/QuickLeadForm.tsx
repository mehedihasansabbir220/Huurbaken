'use client';

import { ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { PROPERTY_TYPES } from '@/lib/lead/schema';
import { cn } from '@/lib/utils';
import { PrivacyNote } from './PrivacyNote';

/**
 * Hero form: postcode + property type → GET /get-an-offer?postcode=…&type=…
 * The full form reads these query params and prefills itself.
 */
export function QuickLeadForm({ className }: { className?: string }) {
  const t = useTranslations('quickForm');
  const to = useTranslations('form.options.propertyType');
  const locale = useLocale() as Locale;
  const action = getPathname({ href: '/get-an-offer', locale });

  return (
    <div className={cn('rounded-panel bg-white p-6 shadow-lg ring-1 ring-mist md:p-8', className)}>
      <h2 className="text-h3">{t('title')}</h2>
      <p className="mt-1 text-small text-stone-500">{t('subtitle')}</p>
      <form action={action} method="get" className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="quick-postcode" className="text-label text-navy-900">
            {t('postcode')}
          </label>
          <Input id="quick-postcode" name="postcode" autoComplete="postal-code" placeholder="1234 AB" maxLength={8} />
        </div>
        <div className="flex flex-col gap-2">
          <span id="quick-type-label" className="text-label text-navy-900">
            {t('type')}
          </span>
          <Select name="type">
            <SelectTrigger aria-labelledby="quick-type-label">
              <SelectValue placeholder={t('typePlaceholder')} />
            </SelectTrigger>
            <SelectContent position="popper">
              {PROPERTY_TYPES.map((type) => (
                <SelectItem key={type} value={type} className="py-2.5 text-base">
                  {to(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" size="xl" className="mt-2 w-full">
          {t('submit')}
          <ArrowRight className="transition-transform duration-150 group-hover/button:translate-x-0.5" />
        </Button>
        <PrivacyNote />
      </form>
    </div>
  );
}
