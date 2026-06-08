'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import HomeSections from '../sections/home';
import AboutSections from '../sections/about';
import ContactSections from '../sections/contact';
import PortfolioSections from '../sections/portfolio';
import ServicesSections from '../sections/services';

function EditorContent() {
  const searchParams = useSearchParams();
  const page = searchParams.get('page');

  const pageConfig: Record<string, { title: string; component: React.ReactNode }> = {
    home: { title: 'Anasayfa Düzenle', component: <HomeSections /> },
    about: { title: 'Hakkımızda Düzenle', component: <AboutSections /> },
    contact: { title: 'İletişim Düzenle', component: <ContactSections /> },
    portfolio: { title: 'Projeler Düzenle', component: <PortfolioSections /> },
    services: { title: 'Hizmetler Düzenle', component: <ServicesSections /> },
  };

  const config = page ? pageConfig[page] : null;

  if (!config) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/pages">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <h1 className="text-2xl font-bold">Sayfa Düzenleyici</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'home', title: 'Anasayfa', desc: 'Hero, hizmetler, projeler ve daha fazlası' },
            { key: 'about', title: 'Hakkımızda', desc: 'Misyon, vizyon, değerler' },
            { key: 'contact', title: 'İletişim', desc: 'Adres, telefon, harita' },
            { key: 'portfolio', title: 'Projeler', desc: 'Sayfa başlığı ve filtre ayarları' },
            { key: 'services', title: 'Hizmetler', desc: 'Sayfa başlığı ve etiket ayarları' },
          ].map((p) => (
            <Link key={p.key} href={`/dashboard/pages/editor?page=${p.key}`}>
              <Card className="cursor-pointer hover:ring-2 hover:ring-primary transition-all">
                <CardContent className="pt-6">
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{p.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/pages/editor">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold">{config.title}</h1>
      </div>
      {config.component}
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>}>
      <EditorContent />
    </Suspense>
  );
}