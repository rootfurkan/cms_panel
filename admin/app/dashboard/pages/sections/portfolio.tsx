'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function PortfolioSections() {
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<Record<string, string>>({});

  useEffect(() => { fetchSections(); }, []);

  const fetchSections = async () => {
    try {
      const res = await api.get('/pages/slug/projeler');
      const map: Record<string, string> = {};
      res.data.sections?.forEach((s: any) => { map[s.key] = s.value; });
      setSections(map);
    } catch {
      setSections({});
    }
  };

  const set = (key: string, value: string) => setSections((s) => ({ ...s, [key]: value }));

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/pages/slug/projeler/sections', { sections, status: 'PUBLISHED' });
      toast.success('Kaydedildi');
    } catch {
      toast.error('Kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Sayfa Başlığı</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Başlık</Label>
            <Input
              value={sections.title || ''}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Projelerimiz"
            />
          </div>
          <div className="space-y-2">
            <Label>Alt Başlık</Label>
            <Input
              value={sections.subtitle || ''}
              onChange={(e) => set('subtitle', e.target.value)}
              placeholder="Tüm çalışmalarımıza göz atın"
            />
          </div>
          <div className="space-y-2">
            <Label>Üst Etiket <span className="text-xs text-muted-foreground font-normal">(başlığın üstündeki küçük altın metin)</span></Label>
            <Input
              value={sections.description || ''}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Seçili Çalışmalar"
            />
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Filtre & Grid Ayarları</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Tümü Butonu Etiketi</Label>
            <Input
              value={sections.filter_all_label || ''}
              onChange={(e) => set('filter_all_label', e.target.value)}
              placeholder="Tümü"
            />
          </div>
          <div className="space-y-2">
            <Label>Boş Durum Mesajı</Label>
            <Input
              value={sections.empty_message || ''}
              onChange={(e) => set('empty_message', e.target.value)}
              placeholder="Bu kategoride henüz proje bulunmuyor."
            />
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>
    </div>
  );
}
