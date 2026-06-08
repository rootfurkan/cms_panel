import { getSettings, getPageBySlug, pageToMap } from '@/lib/api';
import AboutPage from '@/components/AboutPage';

export async function generateMetadata() {
  const page = await getPageBySlug('hakkimizda');
  const data = pageToMap(page);
  const settings = await getSettings();
  return {
    title: data.title ? `${data.title} — ${settings.site_name || 'Arkitek'}` : `Hakkımızda — ${settings.site_name || 'Arkitek'}`,
    description: data.description || settings.meta_description || '',
  };
}

export default async function HakkimizdaPage() {
  const [settingsRes, pageRes] = await Promise.allSettled([
    getSettings(),
    getPageBySlug('hakkimizda'),
  ]);

  const settings = settingsRes.status === 'fulfilled' ? settingsRes.value : {};
  const page = pageRes.status === 'fulfilled' ? pageRes.value : null;
  const data = pageToMap(page);

  return <AboutPage data={data} settings={settings} />;
}
