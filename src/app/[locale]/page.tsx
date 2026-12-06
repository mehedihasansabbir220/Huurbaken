import { setRequestLocale } from 'next-intl/server';
import { Container } from '@/components/common/Container';
import { PageStub } from '@/components/common/PageStub';
import { QuickLeadForm } from '@/components/forms/QuickLeadForm';

export default async function Page({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageStub page="home" />
      <Container className="-mt-8 pb-20"><QuickLeadForm className="max-w-md" /></Container>
    </>
  );
}
