import { notFound } from 'next/navigation';
import { getSettings, getPageBySlug, pageToMap } from '@/lib/api';
import GenericPage from '@/components/GenericPage';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [page, settings] = await Promise.all([
    getPageBySlug(slug),
    getSettings(),
  ]);
  if (!page) return {};
  const data = pageToMap(page);
  return {
    title: page.seoMeta?.metaTitle || `${page.title} — ${settings.site_name || 'Arkitek'}`,
    description: page.seoMeta?.metaDesc || data.content?.replace(/<[^>]+>/g, '').slice(0, 160) || '',
  };
}

export default async function DynamicPage({ params }: Props) {
  const { slug } = await params;
  const [page, settings] = await Promise.all([
    getPageBySlug(slug),
    getSettings(),
  ]);

  if (!page || page.status !== 'PUBLISHED') notFound();

  const data = pageToMap(page);

  return <GenericPage title={page.title} content={data.content || ''} settings={settings} />;
}
