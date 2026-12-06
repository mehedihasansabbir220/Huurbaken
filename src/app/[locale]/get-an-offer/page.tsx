import { setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageStub } from '@/components/common/PageStub';
import { LeadForm } from '@/components/forms/LeadForm';

export default async function Page({ params }: PageProps<'/[locale]/get-an-offer'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageStub page="getAnOffer" />
      <Container className="-mt-8 pb-20"><LeadForm className="max-w-3xl" /></Container>
    </>
  );
}
