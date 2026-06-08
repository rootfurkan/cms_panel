import { notFound } from 'next/navigation';
import { getSettings, getServices, getServiceBySlug } from '@/lib/api';
import ServiceDetailPage from '@/components/ServiceDetailPage';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    getSettings(),
  ]);
  if (!service) return {};
  return {
    title: `${service.title} — ${settings.site_name || 'Arkitek'}`,
    description: service.description || '',
    openGraph: service.image ? { images: [service.image] } : undefined,
  };
}

export default async function HizmetDetayPage({ params }: Props) {
  const { slug } = await params;
  const [service, settings, allServices] = await Promise.all([
    getServiceBySlug(slug),
    getSettings(),
    getServices(),
  ]);

  if (!service || !service.isActive) notFound();

  const related = (allServices as any[])
    .filter((s) => s.isActive && s.slug !== slug)
    .slice(0, 3);

  return <ServiceDetailPage service={service} related={related} settings={settings} />;
}
