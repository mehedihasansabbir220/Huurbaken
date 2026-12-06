import { getTranslations } from 'next-intl/server';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export const FAQ_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10'] as const;
export const FAQ_TEASER = ['q1', 'q2', 'q3', 'q7'] as const;
export type FaqKey = (typeof FAQ_KEYS)[number];

/** FAQ accordion (shadcn). Answers are also emitted as FAQPage JSON-LD on the FAQ page. */
export async function FaqList({ keys }: { keys: readonly FaqKey[] }) {
  const t = await getTranslations('faq.items');
  return (
    <Accordion type="single" collapsible className="border-t">
      {keys.map((key) => (
        <AccordionItem key={key} value={key} className="border-b">
          <AccordionTrigger className="py-5 text-left text-h4 font-semibold text-navy-900 hover:no-underline">
            {t(`${key}.q`)}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-body text-stone-500">
            <p className="max-w-[65ch]">{t(`${key}.a`)}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
