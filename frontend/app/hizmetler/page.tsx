import { getSettings, getServices, getPageBySlug, pageToMap } from '@/lib/api';
import HizmetlerPage from '@/components/HizmetlerPage';

export async function generateMetadata() {
  const [page, settings] = await Promise.all([
    getPageBySlug('hizmetler'),
    getSettings(),
  ]);
  const data = pageToMap(page);
  return {
    title: data.title
      ? `${data.title} — ${settings.site_name || 'Arkitek'}`
      : `Hizmetlerimiz — ${settings.site_name || 'Arkitek'}`,
    description: data.subtitle || settings.meta_description || '',
  };
}

export default async function HizmetlerListPage() {
  const [settingsRes, servicesRes, pageRes] = await Promise.allSettled([
    getSettings(),
    getServices(),
    getPageBySlug('hizmetler'),
  ]);

  const settings = settingsRes.status === 'fulfilled' ? settingsRes.value : {};
  const services = servicesRes.status === 'fulfilled' ? servicesRes.value : [];
  const page = pageRes.status === 'fulfilled' ? pageRes.value : null;
  const pageData = pageToMap(page);

  return <HizmetlerPage services={services} pageData={pageData} settings={settings} />;
}
