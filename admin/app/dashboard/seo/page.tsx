'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function SeoPage() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/seo/settings');
      setSettings(res.data);
    } catch {
      toast.error('SEO ayarları yüklenemedi');
    }
  };

  const set = (key: string, value: string) => {
    setSettings((s) => ({ ...s, [key]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = Object.entries(settings).map(([key, value]) => ({ key, value }));
      await api.post('/seo/settings', payload);
      toast.success('SEO ayarları kaydedildi');
    } catch {
      toast.error('SEO ayarları kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSitemapRefresh = async () => {
    try {
      await api.get('/seo/sitemap.xml');
      toast.success('Sitemap yenilendi');
    } catch {
      toast.error('Sitemap yenilenemedi');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">SEO Ayarları</h1>
        <p className="text-muted-foreground">Arama motoru optimizasyon ayarları</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader><CardTitle>Genel SEO</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Site Başlığı Formatı</Label>
              <Input
                value={settings.meta_title || ''}
                onChange={(e) => set('meta_title', e.target.value)}
                placeholder="Site Adı | Sayfa Başlığı"
              />
            </div>
            <div className="space-y-2">
              <Label>Varsayılan Meta Açıklama</Label>
              <Input
                value={settings.meta_description || ''}
                onChange={(e) => set('meta_description', e.target.value)}
                placeholder="Sitenizin genel açıklaması"
              />
            </div>
            <div className="space-y-2">
              <Label>Google Search Console Doğrulama Kodu</Label>
              <Input
                value={settings.google_verification || ''}
                onChange={(e) => set('google_verification', e.target.value)}
                placeholder="google-site-verification=..."
              />
            </div>
            <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Robots.txt</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <textarea
              className="w-full h-40 p-3 text-sm border rounded-lg bg-background font-mono"
              value={settings.robots_txt || 'User-agent: *\nAllow: /'}
              onChange={(e) => set('robots_txt', e.target.value)}
            />
            <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Sitemap</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Sitemap otomatik olarak tüm yayınlanmış sayfa ve yazılardan oluşturulur.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleSitemapRefresh}>
                Sitemap Yenile
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/seo/sitemap.xml`, '_blank')}
              >
                Sitemap Görüntüle
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}