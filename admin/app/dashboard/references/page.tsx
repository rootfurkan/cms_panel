'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Upload, Pencil, Trash2, GripVertical, ExternalLink, Settings2, Save } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Reference {
  id: number;
  name: string;
  logo: string;
  url?: string;
  order: number;
  isActive: boolean;
}

interface CarouselSettings {
  references_speed: string;
  references_per_view: string;
  references_per_group: string;
  references_autoplay: string;
}

const MEDIA_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

export default function ReferencesPage() {
  const [items, setItems] = useState<Reference[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Reference | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', url: '', isActive: true });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [settings, setSettings] = useState<CarouselSettings>({
    references_speed: '3000',
    references_per_view: '5',
    references_per_group: '1',
    references_autoplay: 'true',
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [refsRes, settingsRes] = await Promise.allSettled([
        api.get('/references'),
        api.get('/settings'),
      ]);
      if (refsRes.status === 'fulfilled') setItems(refsRes.value.data);
      if (settingsRes.status === 'fulfilled') {
        const all: any[] = settingsRes.value.data;
        const keys = ['references_speed', 'references_per_view', 'references_per_group', 'references_autoplay'];
        const mapped: any = { ...settings };
        keys.forEach((k) => {
          const found = all.find((s: any) => s.key === k);
          if (found) mapped[k] = found.value;
        });
        setSettings(mapped);
      }
    } catch {
      toast.error('Yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const getLogoUrl = (logo: string) => {
    if (!logo) return '';
    if (logo.startsWith('http')) return logo;
    return `${MEDIA_BASE}${logo}`;
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleOpen = (item?: Reference) => {
    if (item) {
      setEditing(item);
      setForm({ name: item.name, url: item.url || '', isActive: item.isActive });
      setLogoPreview(getLogoUrl(item.logo));
    } else {
      setEditing(null);
      setForm({ name: '', url: '', isActive: true });
      setLogoPreview('');
    }
    setLogoFile(null);
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing && !logoFile) { toast.error('Logo seçiniz'); return; }

    setUploading(true);
    try {
      let logoPath = editing?.logo || '';

      if (logoFile) {
        const fd = new FormData();
        fd.append('file', logoFile);
        const uploadRes = await api.post('/media/upload', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        logoPath = uploadRes.data.filepath || uploadRes.data.url;
      }

      const payload = { ...form, logo: logoPath, order: editing?.order ?? items.length };

      if (editing) {
        await api.put(`/references/${editing.id}`, payload);
        toast.success('Referans güncellendi');
      } else {
        await api.post('/references', payload);
        toast.success('Referans eklendi');
      }
      setOpen(false);
      fetchAll();
    } catch {
      toast.error('İşlem başarısız');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/references/${deleteId}`);
      toast.success('Referans silindi');
      setDeleteId(null);
      fetchAll();
    } catch {
      toast.error('Silinemedi');
    }
  };

  const handleToggleActive = async (item: Reference) => {
    try {
      await api.put(`/references/${item.id}`, { isActive: !item.isActive });
      fetchAll();
    } catch {
      toast.error('Güncellenemedi');
    }
  };

  const handleOrderChange = async (id: number, newOrder: number) => {
    try {
      await api.put(`/references/${id}`, { order: newOrder });
      fetchAll();
    } catch {}
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await api.post(
        '/settings',
        Object.entries(settings).map(([key, value]) => ({ key, value, group: 'references' }))
      );
      toast.success('Carousel ayarları kaydedildi');
    } catch {
      toast.error('Ayarlar kaydedilemedi');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Referanslar</h1>
          <p className="text-muted-foreground">Müşteri ve iş ortağı logolarını yönetin</p>
        </div>
        <Button onClick={() => handleOpen()}>
          <Upload className="h-4 w-4 mr-2" />Logo Ekle
        </Button>
      </div>

      {/* Carousel Ayarları */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            Carousel Ayarları
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label className="text-xs">Geçiş Hızı (ms)</Label>
              <Input
                type="number"
                min="500"
                max="10000"
                step="100"
                value={settings.references_speed}
                onChange={(e) => setSettings((s) => ({ ...s, references_speed: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">Örn: 3000 = 3 saniye</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Görünen Adet</Label>
              <Input
                type="number"
                min="1"
                max="10"
                value={settings.references_per_view}
                onChange={(e) => setSettings((s) => ({ ...s, references_per_view: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">Aynı anda kaç logo</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Kaçar Kayacak</Label>
              <Input
                type="number"
                min="1"
                max="10"
                value={settings.references_per_group}
                onChange={(e) => setSettings((s) => ({ ...s, references_per_group: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">Her adımda kaç logo</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Otomatik Oynat</Label>
              <div className="flex items-center gap-2 pt-2">
                <Switch
                  checked={settings.references_autoplay === 'true'}
                  onCheckedChange={(v) => setSettings((s) => ({ ...s, references_autoplay: v ? 'true' : 'false' }))}
                />
                <span className="text-sm">{settings.references_autoplay === 'true' ? 'Açık' : 'Kapalı'}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button size="sm" onClick={handleSaveSettings} disabled={savingSettings}>
              <Save className="h-4 w-4 mr-2" />
              {savingSettings ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logo Listesi */}
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Upload className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>Henüz referans eklenmemiş</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`group relative border rounded-lg p-4 flex flex-col items-center gap-2 transition-all ${
                    item.isActive ? 'border-gray-200 bg-white' : 'border-dashed border-gray-300 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="w-full h-16 flex items-center justify-center">
                    {item.logo ? (
                      <img
                        src={getLogoUrl(item.logo)}
                        alt={item.name}
                        className="max-h-14 max-w-full object-contain"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs">
                        Logo
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-medium text-center truncate w-full">{item.name}</p>
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" />Site
                    </a>
                  )}
                  <div className="flex items-center gap-1 mt-1">
                    <Input
                      type="number"
                      defaultValue={item.order}
                      onBlur={(e) => handleOrderChange(item.id, parseInt(e.target.value) || 0)}
                      className="h-6 w-14 text-xs text-center px-1"
                      title="Sıra"
                    />
                  </div>
                  {/* Aksiyon butonları */}
                  <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleToggleActive(item)}
                      className={`w-5 h-5 rounded text-xs flex items-center justify-center ${
                        item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'
                      }`}
                      title={item.isActive ? 'Pasif yap' : 'Aktif yap'}
                    >
                      {item.isActive ? '✓' : '○'}
                    </button>
                    <button
                      onClick={() => handleOpen(item)}
                      className="w-5 h-5 rounded bg-blue-50 text-blue-600 flex items-center justify-center"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => setDeleteId(item.id)}
                      className="w-5 h-5 rounded bg-red-50 text-red-500 flex items-center justify-center"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ekle/Düzenle Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? 'Referans Düzenle' : 'Referans Ekle'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Logo yükleme */}
            <div className="space-y-2">
              <Label>Logo</Label>
              <div
                className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                {logoPreview ? (
                  <img src={logoPreview} alt="Preview" className="max-h-20 mx-auto object-contain" />
                ) : (
                  <div className="text-muted-foreground text-sm">
                    <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    Tıklayın veya sürükleyin
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
              {!editing && <p className="text-xs text-muted-foreground">PNG, SVG, JPG — şeffaf arka plan önerilir</p>}
            </div>

            <div className="space-y-2">
              <Label>Firma Adı <span className="text-muted-foreground">(opsiyonel)</span></Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Örn: Acme Corp"
              />
            </div>

            <div className="space-y-2">
              <Label>Website URL <span className="text-muted-foreground">(opsiyonel)</span></Label>
              <Input
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                placeholder="https://..."
                type="url"
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
              />
              <Label>Aktif</Label>
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>İptal</Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? 'Yükleniyor...' : editing ? 'Güncelle' : 'Ekle'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Silme Onay */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Referansı Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu referansı silmek istediğinizden emin misiniz?</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
