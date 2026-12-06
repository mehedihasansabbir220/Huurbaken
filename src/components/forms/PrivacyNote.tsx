import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';

/** "Free and without obligation. We never share your details." (design system §6) */
export function PrivacyNote({ className }: { className?: string }) {
  const t = useTranslations('form');
  return (
    <p className={`flex items-center gap-2 text-small text-stone-500 ${className ?? ''}`}>
      <Lock aria-hidden className="size-4 shrink-0 text-teal-600" />
      {t('privacyNote')}
    </p>
  );
}
