import type { Metadata } from 'next';
import './globals.css';
import { getSettings, getActiveModules } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ThemeStyles from '@/components/ThemeStyles';
import { TranslationProvider } from '@/context/TranslationContext';
import MaintenanceScreen from '@/components/MaintenanceScreen';

function getSafeMetadataBase(rawUrl?: string): URL {
  const fallback = 'http://localhost:3004';
  const value = (rawUrl || '').trim();

  if (!value) {
    return new URL(fallback);
  }

  try {
    return new URL(value);
  } catch {
    try {
      return new URL(`https://${value}`);
    } catch {
      return new URL(fallback);
    }
  }
}

export async function generateMetadata(): Promise<Metadata> {
  try {
    const s = await getSettings();
    const rawUrl =
      s.site_url ||
      s.siteUrl ||
      s.canonical_url ||
      s.canonicalUrl ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      '';

    return {
      metadataBase: getSafeMetadataBase(rawUrl),
      title: s.site_name || s.meta_title || 'Arkitek',
      description: s.meta_description || s.site_description || '',
      icons: {
        icon: s.favicon || '/favicon.ico',
        shortcut: s.favicon || '/favicon.ico',
      },
    };
  } catch {
    return {
      metadataBase: getSafeMetadataBase(process.env.NEXT_PUBLIC_SITE_URL),
      title: 'Arkitek',
      description: '',
    };
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let settings: Record<string, string> = {};
  let activeModules: string[] = [];
  try { settings = await getSettings(); } catch {}
  try { activeModules = await getActiveModules(); } catch {}

  const translationEnabled = activeModules.includes('translation');
  const maintenanceEnabled = settings.maintenance_mode === 'true';

  return (
    <html lang="tr">
      <head>
        {settings.favicon && (
          // eslint-disable-next-line @next/next/no-page-custom-font
          <link rel="icon" type="image/png" href={settings.favicon} sizes="any" />
        )}
        <ThemeStyles />
      </head>
      <body>
        {maintenanceEnabled ? (
          <MaintenanceScreen settings={settings} />
        ) : (
          <TranslationProvider>
            <Navbar settings={settings} translationEnabled={translationEnabled} />
            {children}
            <Footer settings={settings} />
          </TranslationProvider>
        )}
      </body>
    </html>
  );
}
