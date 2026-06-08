'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function ContactSections() {
  const [loading, setLoading] = useState(false);
  const [sections, setSections] = useState<Record<string, string>>({});

  useEffect(() => { fetchSections(); }, []);

  const fetchSections = async () => {
    try {
      const res = await api.get('/pages/slug/iletisim');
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
      await api.put('/pages/slug/iletisim/sections', { sections, status: 'PUBLISHED' });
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
        <CardHeader><CardTitle>Iletisim Bilgileri</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Adres</Label>
            <Input value={sections.address || ''} onChange={(e) => set('address', e.target.value)} placeholder="Ornek Mah. Ornek Sok. No:1 Istanbul" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input value={sections.phone || ''} onChange={(e) => set('phone', e.target.value)} placeholder="+90 555 555 55 55" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={sections.email || ''} onChange={(e) => set('email', e.target.value)} placeholder="info@example.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Calisma Saatleri</Label>
            <Input value={sections.working_hours || ''} onChange={(e) => set('working_hours', e.target.value)} placeholder="Pzt-Cuma 09:00-18:00" />
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Harita</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Google Maps Embed Kodu</Label>
            <textarea
              className="w-full p-3 border rounded-lg text-sm bg-background min-h-[100px] font-mono"
              value={sections.map_embed || ''}
              onChange={(e) => set('map_embed', e.target.value)}
              placeholder='<iframe src="https://maps.google.com/..." ...></iframe>'
            />
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Iletisim Formu</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Form Basligi</Label>
            <Input value={sections.form_title || ''} onChange={(e) => set('form_title', e.target.value)} placeholder="Bize Ulasin" />
          </div>
          <div className="space-y-2">
            <Label>Form Alt Basligi</Label>
            <Input value={sections.form_subtitle || ''} onChange={(e) => set('form_subtitle', e.target.value)} placeholder="En kisa surede geri donecegiz" />
          </div>
          <div className="space-y-2">
            <Label>Form Shortcode</Label>
            <Input value={sections.contact_form_shortcode || ''} onChange={(e) => set('contact_form_shortcode', e.target.value)} placeholder='[form slug="iletisim-formu"]' />
            <p className="text-xs text-muted-foreground">Bu alan doluysa iletisim bolumunde secilen form gosterilir.</p>
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>
    </div>
  );
}

