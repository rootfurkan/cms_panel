'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Pencil, Trash2, Upload, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import RichEditor from '@/components/editor/RichEditor';

interface Service {
  id: number;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  icon?: string;
  image?: string;
  isActive: boolean;
  order: number;
}

// Lucide ikonlarından seçki
const ICON_LIST = [
  { name: 'star', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: 'zap', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
  { name: 'shield', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
  { name: 'heart', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' },
  { name: 'settings', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' },
  { name: 'code', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>' },
  { name: 'globe', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' },
  { name: 'smartphone', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>' },
  { name: 'monitor', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>' },
  { name: 'trending-up', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>' },
  { name: 'users', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
  { name: 'mail', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>' },
  { name: 'phone', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.5a16 16 0 0 0 6.29 6.29l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' },
  { name: 'camera', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>' },
  { name: 'paint', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 13.5V20a2 2 0 002 2h16a2 2 0 002-2v-6.5"/><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>' },
  { name: 'database', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>' },
  { name: 'cloud', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>' },
  { name: 'lock', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' },
  { name: 'check-circle', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' },
  { name: 'award', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>' },
  { name: 'briefcase', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>' },
  { name: 'layers', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>' },
  { name: 'target', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>' },
  { name: 'tool', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>' },
  { name: 'package', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>' },
];

function IconPicker({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'library' | 'svg' | 'emoji'>('library');
  const [search, setSearch] = useState('');
  const [customSvg, setCustomSvg] = useState('');
  const [emoji, setEmoji] = useState('');

  const filtered = ICON_LIST.filter((i) => i.name.includes(search.toLowerCase()));

  const isSvg = value?.startsWith('<svg');
  const isEmoji = value && !value.startsWith('<svg') && value.length <= 4;

  return (
    <div>
      <Label className="text-xs mb-1 block">İkon</Label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-16 h-16 border-2 border-dashed rounded-lg flex items-center justify-center hover:border-primary transition-colors bg-gray-50 dark:bg-gray-800"
        >
          {value ? (
            isSvg ? (
              <span className="w-8 h-8 text-primary" dangerouslySetInnerHTML={{ __html: value }} />
            ) : (
              <span className="text-2xl">{value}</span>
            )
          ) : (
            <Plus className="h-6 w-6 text-muted-foreground" />
          )}
        </button>
        <div className="text-xs text-muted-foreground space-y-1">
          <p>İkon seçmek için tıklayın</p>
          <p>SVG, emoji veya kütüphane</p>
          {value && (
            <button type="button" className="text-red-500 flex items-center gap-1" onClick={() => onChange('')}>
              <X className="h-3 w-3" />Temizle
            </button>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>İkon Seç</DialogTitle></DialogHeader>
          <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="library">İkon Kütüphanesi</TabsTrigger>
              <TabsTrigger value="svg">SVG Yükle</TabsTrigger>
              <TabsTrigger value="emoji">Emoji</TabsTrigger>
            </TabsList>

            <TabsContent value="library" className="space-y-3 mt-4">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-8 h-8" placeholder="İkon ara..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="grid grid-cols-8 gap-2 max-h-64 overflow-y-auto">
                {filtered.map((icon) => (
                  <button
                    key={icon.name}
                    type="button"
                    title={icon.name}
                    onClick={() => { onChange(icon.svg); setOpen(false); }}
                    className={`w-10 h-10 border rounded-lg flex items-center justify-center hover:border-primary hover:bg-primary/5 transition-colors ${value === icon.svg ? 'border-primary bg-primary/10' : ''}`}
                  >
                    <span className="w-5 h-5" dangerouslySetInnerHTML={{ __html: icon.svg }} />
                  </button>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="svg" className="space-y-3 mt-4">
              <p className="text-xs text-muted-foreground">SVG kodunuzu yapıştırın. Örn: &lt;svg xmlns="..."&gt;...&lt;/svg&gt;</p>
              <textarea
                className="w-full p-3 border rounded-lg text-sm font-mono bg-gray-50 dark:bg-gray-800 min-h-[120px]"
                placeholder='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">...</svg>'
                value={customSvg}
                onChange={(e) => setCustomSvg(e.target.value)}
              />
              {customSvg && (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 border rounded-lg flex items-center justify-center bg-gray-50">
                    <span className="w-8 h-8" dangerouslySetInnerHTML={{ __html: customSvg }} />
                  </div>
                  <span className="text-sm text-muted-foreground">Önizleme</span>
                </div>
              )}
              <Button type="button" disabled={!customSvg} onClick={() => { onChange(customSvg); setOpen(false); setCustomSvg(''); }}>
                Bu SVG'yi Kullan
              </Button>
            </TabsContent>

            <TabsContent value="emoji" className="space-y-3 mt-4">
              <p className="text-xs text-muted-foreground">Emoji yapıştırın veya yazın</p>
              <div className="flex items-center gap-3">
                <Input
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  placeholder="🚀"
                  className="w-24 text-2xl text-center"
                />
                {emoji && <span className="text-4xl">{emoji}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {['🚀', '⚡', '🎯', '💡', '🔧', '🎨', '📱', '💻', '🌐', '🔒', '📊', '✅', '🏆', '💎', '🌟', '🔥', '📝', '🎪', '🛠️', '🎭'].map((e) => (
                  <button
                    key={e}
                    type="button"
                    className="w-10 h-10 border rounded-lg text-xl hover:border-primary hover:bg-primary/5 transition-colors"
                    onClick={() => { setEmoji(e); }}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <Button type="button" disabled={!emoji} onClick={() => { onChange(emoji); setOpen(false); setEmoji(''); }}>
                Bu Emojiyi Kullan
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ImagePicker({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const getUrl = (filepath: string) => {
    if (!filepath) return '';
    if (filepath.startsWith('http')) return filepath;
    return `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${filepath}`;
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange(getUrl(res.data.filepath));
      toast.success('Görsel yüklendi');
    } catch {
      toast.error('Yükleme başarısız');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs">Görsel</Label>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
      {value ? (
        <div className="relative group w-full h-40 border rounded-lg overflow-hidden">
          <img src={value} alt="Hizmet görseli" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => fileRef.current?.click()} disabled={uploading}>
              <Upload className="h-3 w-3 mr-1" />Değiştir
            </Button>
            <Button type="button" size="sm" variant="destructive" onClick={() => onChange('')}>
              <X className="h-3 w-3 mr-1" />Kaldır
            </Button>
          </div>
        </div>
      ) : (
        <div
          className="w-full h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">{uploading ? 'Yükleniyor...' : 'Görsel yüklemek için tıklayın'}</p>
          <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WEBP</p>
        </div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [form, setForm] = useState({
    title: '', slug: '', description: '', content: '', icon: '', image: '', isActive: true, order: 0,
  });

  useEffect(() => { fetchServices(); }, []);

  const fetchServices = async () => {
    try {
      const res = await api.get('/services');
      setServices(res.data);
    } catch {
      toast.error('Hizmetler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const slugify = (text: string) =>
    text.toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const getUrl = (filepath: string) => {
    if (!filepath) return '';
    if (filepath.startsWith('http')) return filepath;
    return `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${filepath}`;
  };

  const handleOpen = (service?: Service) => {
    if (service) {
      setEditing(service);
      setForm({
        title: service.title, slug: service.slug,
        description: service.description || '', content: service.content || '',
        icon: service.icon || '', image: service.image || '',
        isActive: service.isActive, order: service.order,
      });
    } else {
      setEditing(null);
      setForm({ title: '', slug: '', description: '', content: '', icon: '', image: '', isActive: true, order: 0 });
    }
    setOpen(true);
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    if (editing) {
      await api.put(`/services/${editing.id}`, form);
      toast.success('Hizmet güncellendi');
    } else {
      await api.post('/services', form);
      toast.success('Hizmet oluşturuldu');
    }
    setOpen(false);
    fetchServices();
  } catch (err: any) {
    const msg = err?.response?.data?.message;
    toast.error(typeof msg === 'string' ? msg : 'İşlem başarısız');
  }
};

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/services/${deleteId}`);
      toast.success('Hizmet silindi');
      setDeleteId(null);
      fetchServices();
    } catch {
      toast.error('Hizmet silinemedi');
    }
  };

  const filtered = services.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hizmetler</h1>
          <p className="text-muted-foreground">Hizmetlerinizi yönetin</p>
        </div>
        <Button onClick={() => handleOpen()}><Plus className="h-4 w-4 mr-2" />Yeni Hizmet</Button>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span>Sayfada</span>
              <Select value={perPage.toString()} onValueChange={(v) => { setPerPage(parseInt(v)); setPage(1); }}>
                <SelectTrigger className="w-16 h-7"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span>kayıt göster</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>Arama:</span>
              <Input className="h-7 w-48" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium w-16">İkon</th>
                  <th className="text-left py-2 font-medium w-16">Görsel</th>
                  <th className="text-left py-2 font-medium">Hizmet</th>
                  <th className="text-left py-2 font-medium">Açıklama</th>
                  <th className="text-left py-2 font-medium">Sıra</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="py-2 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">Hizmet bulunamadı</td></tr>
                ) : paginated.map((service) => (
                  <tr key={service.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-2">
                      {service.icon ? (
                        service.icon.startsWith('<svg') ? (
                          <div className="w-8 h-8 text-primary" dangerouslySetInnerHTML={{ __html: service.icon }} />
                        ) : (
                          <span className="text-2xl">{service.icon}</span>
                        )
                      ) : (
                        <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded" />
                      )}
                    </td>
                    <td className="py-2">
                      {service.image ? (
                        <img src={getUrl(service.image)} alt={service.title} className="w-10 h-10 object-cover rounded" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded" />
                      )}
                    </td>
                    <td className="py-3 font-medium">{service.title}</td>
                    <td className="py-3 text-muted-foreground max-w-[200px] truncate">{service.description || '—'}</td>
                    <td className="py-3 text-muted-foreground">{service.order}</td>
                    <td className="py-3">
                      <Badge variant={service.isActive ? 'default' : 'secondary'}>
                        {service.isActive ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpen(service)}>
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(service.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="flex items-center justify-between text-sm text-muted-foreground pt-2">
            <span>{filtered.length} kayıttan {filtered.length === 0 ? 0 : Math.min((page - 1) * perPage + 1, filtered.length)} - {Math.min(page * perPage, filtered.length)} gösteriliyor.</span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button key={p} variant={p === page ? 'default' : 'outline'} size="icon" className="h-7 w-7" onClick={() => setPage(p)}>{p}</Button>
              ))}
              <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === totalPages || totalPages === 0} onClick={() => setPage((p) => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hizmet Ekle/Düzenle Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Hizmet Düzenle' : 'Yeni Hizmet'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="general">
              <TabsList className="grid grid-cols-3 w-full mb-4">
                <TabsTrigger value="general">Genel</TabsTrigger>
                <TabsTrigger value="content">İçerik</TabsTrigger>
                <TabsTrigger value="media">Medya</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Hizmet Adı</Label>
                    <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: slugify(e.target.value) }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Slug</Label>
                    <Input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Kısa Açıklama</Label>
                    <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                  </div>
                    <div className="space-y-2">
                    <Label>Sıra</Label>
                    <Input
                        type="number"
                        value={form.order}
                        onChange={(e) => setForm((f) => ({ ...f, order: parseInt(e.target.value) || 0 }))}
                        min={0}
                    />
                    {services
                        .filter((s) => s.order === form.order && s.id !== editing?.id && form.order > 0)
                        .length > 0 && (
                        <p className="text-xs text-red-500">
                        Bu sıra zaten "{services.find((s) => s.order === form.order && s.id !== editing?.id)?.title}" tarafından kullanılıyor.
                        </p>
                    )}
                    </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                    <Label htmlFor="isActive">Aktif</Label>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="content" className="space-y-4">
                <Label>İçerik</Label>
                <RichEditor content={form.content} onChange={(content) => setForm((f) => ({ ...f, content }))} />
              </TabsContent>

              <TabsContent value="media" className="space-y-6">
                <IconPicker value={form.icon} onChange={(val) => setForm((f) => ({ ...f, icon: val }))} />
                <ImagePicker value={form.image} onChange={(val) => setForm((f) => ({ ...f, image: val }))} />
              </TabsContent>
            </Tabs>

            <div className="flex gap-2 justify-end mt-6 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>İptal</Button>
              <Button type="submit">{editing ? 'Güncelle' : 'Oluştur'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Hizmeti Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu hizmeti silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}