import { setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageStub } from '@/components/common/PageStub';
import { ContactForm } from '@/components/forms/ContactForm';

export default async function Page({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageStub page="contact" />
      <Container className="-mt-8 pb-20"><ContactForm className="max-w-xl" /></Container>
    </>
  );
}
