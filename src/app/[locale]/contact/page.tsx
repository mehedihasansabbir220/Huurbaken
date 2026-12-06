import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageHero } from '@/components/common/PageHero';
import { Section } from '@/components/common/Section';
import { ContactForm } from '@/components/forms/ContactForm';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/page-metadata';

export function generateMetadata({ params }: PageProps<'/[locale]/contact'>) {
  return pageMetadata(params, '/contact', 'contact');
}

export default async function Page({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('pages.contact');
  const { street, postcode, city } = site.address;

  const rows = [
    { Icon: Phone, label: t('details.phone'), value: site.phone, href: site.phoneHref },
    { Icon: Mail, label: t('details.email'), value: site.email, href: `mailto:${site.email}` },
    { Icon: MapPin, label: t('details.address'), value: `${street}, ${postcode} ${city}` },
    { Icon: Clock, label: t('details.hours'), value: t('details.hoursValue') },
  ];

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} lead={t('description')} />
      <Section tone="white">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="text-h3">{t('details.title')}</h2>
            <dl className="mt-6 flex flex-col gap-6">
              {rows.map(({ Icon, label, value, href }) => (
                <div key={label} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-teal-600/10">
                    <Icon aria-hidden className="size-5 text-teal-600" strokeWidth={1.75} />
                  </span>
                  <div>
                    <dt className="text-small text-stone-500">{label}</dt>
                    <dd className="text-navy-900 font-semibold">
                      {href ? (
                        <a href={href} className="break-all hover:text-teal-600">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-7">
            <h2 className="text-h3">{t('formTitle')}</h2>
            <p className="mt-2 text-stone-500">{t('formLead')}</p>
            <ContactForm className="mt-6" />
          </div>
        </Container>
      </Section>
    </>
  );
}
