'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Upload, Loader2 } from 'lucide-react';
import api from '@/lib/api';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

export default function AboutSections() {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sections, setSections] = useState<Record<string, string>>({});
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => { fetchSections(); }, []);

  const fetchSections = async () => {
    try {
      const res = await api.get('/pages/slug/hakkimizda');
      const map: Record<string, string> = {};
      res.data.sections?.forEach((s: any) => { map[s.key] = s.value; });
      setSections(map);
    } catch {
      setSections({});
    }
  };

  const set = (key: string, value: string) => setSections((s) => ({ ...s, [key]: value }));

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set('image', `${API_BASE}${res.data.filepath}`);
    } catch {
      toast.error('Yükleme başarısız');
    } finally {
      setUploading(false);
    }
  };

const handleSave = async () => {
  setLoading(true);
  try {
    await api.put('/pages/slug/hakkimizda/sections', { sections, status: 'PUBLISHED' });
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
        <CardHeader><CardTitle>Genel Bilgiler</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Sayfa Başlığı</Label>
            <Input value={sections.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="Hakkımızda" />
          </div>
          <div className="space-y-2">
            <Label>Ana Metin</Label>
            <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[120px]" value={sections.description || ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Görsel URL</Label>
            <div className="flex gap-2">
              <Input
                value={sections.image || ''}
                onChange={(e) => set('image', e.target.value)}
                placeholder="https://... veya yükle →"
                className="flex-1"
              />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={imageInputRef}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(file);
                  e.target.value = '';
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                disabled={uploading}
                onClick={() => imageInputRef.current?.click()}
                title="Görsel yükle"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Misyon & Vizyon</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Misyon</Label>
            <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[80px]" value={sections.mission || ''} onChange={(e) => set('mission', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Vizyon</Label>
            <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[80px]" value={sections.vision || ''} onChange={(e) => set('vision', e.target.value)} />
          </div>
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Değerlerimiz</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Değer {i} Başlığı</Label>
                <Input value={sections[`value_${i}_title`] || ''} onChange={(e) => set(`value_${i}_title`, e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Değer {i} Açıklaması</Label>
                <Input value={sections[`value_${i}_desc`] || ''} onChange={(e) => set(`value_${i}_desc`, e.target.value)} />
              </div>
            </div>
          ))}
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Neden Biz?</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Başlık</Label>
            <Input value={sections.why_title || ''} onChange={(e) => set('why_title', e.target.value)} placeholder="Neden Bizi Seçmelisiniz?" />
          </div>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Madde {i} Başlığı</Label>
                <Input value={sections[`why_${i}_title`] || ''} onChange={(e) => set(`why_${i}_title`, e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Madde {i} Açıklaması</Label>
                <Input value={sections[`why_${i}_desc`] || ''} onChange={(e) => set(`why_${i}_desc`, e.target.value)} />
              </div>
            </div>
          ))}
          <Button onClick={handleSave} disabled={loading}>Kaydet</Button>
        </CardContent>
      </Card>
    </div>
  );
}