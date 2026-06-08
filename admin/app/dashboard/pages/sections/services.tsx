'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function ServicesSections() {
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<Record<string, string>>({});

  useEffect(() => { fetchSections(); }, []);

  const fetchSections = async () => {
    try {
      const res = await api.get('/pages/slug/hizmetler');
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
      await api.put('/pages/slug/hizmetler/sections', { sections, status: 'PUBLISHED' });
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
              placeholder="Hizmetlerimiz"
            />
          </div>
          <div className="space-y-2">
            <Label>Alt Başlık</Label>
            <Input
              value={sections.subtitle || ''}
              onChange={(e) => set('subtitle', e.target.value)}
              placeholder="Sunduğumuz hizmetlere göz atın"
            />
          </div>
          <div className="space-y-2">
            <Label>
              Üst Etiket{' '}
              <span className="text-xs text-muted-foreground font-normal">
                (başlığın üstündeki küçük altın metin)
              </span>
            </Label>
            <Input
              value={sections.description || ''}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Uzmanlık Alanları"
            />
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>
    </div>
  );
}
