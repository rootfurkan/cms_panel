import { getSettings, getPageBySlug, pageToMap } from '@/lib/api';
import ContactSection from '@/components/ContactSection';
import ContactPageHero from '@/components/ContactPageHero';

export async function generateMetadata() {
  const settings = await getSettings();
  return {
    title: `İletişim — ${settings.site_name || 'Arkitek'}`,
    description: settings.meta_description || '',
  };
}

export default async function IletisimPage() {
  const [settingsRes, pageRes] = await Promise.allSettled([
    getSettings(),
    getPageBySlug('iletisim'),
  ]);

  const settings = settingsRes.status === 'fulfilled' ? settingsRes.value : {};
  const page = pageRes.status === 'fulfilled' ? pageRes.value : null;
  const pageData = pageToMap(page);

  // Page section verileri settings'i override eder
  const mergedSettings: Record<string, string> = {
    ...settings,
    ...(pageData.address && { address: pageData.address }),
    ...(pageData.phone && { phone: pageData.phone }),
    ...(pageData.email && { contact_email: pageData.email }),
    ...(pageData.working_hours && { working_hours: pageData.working_hours }),
    ...(pageData.contact_form_shortcode && { contact_form_shortcode: pageData.contact_form_shortcode }),
  };

  return (
    <main>
      <ContactPageHero
        title={pageData.form_title || 'İletişime Geçin'}
        subtitle={pageData.form_subtitle || ''}
      />
      <ContactSection settings={mergedSettings} data={pageData} />
      {pageData.map_embed && (
        <div
          className="w-full"
          style={{ height: '450px' }}
          dangerouslySetInnerHTML={{ __html: pageData.map_embed }}
        />
      )}
    </main>
  );
}
