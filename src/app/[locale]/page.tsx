import { setRequestLocale } from 'next-intl/server';
import { PageStub } from '@/components/common/PageStub';

export default async function Page({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PageStub page="home" />;
}
