'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Upload, Eye, EyeOff, CheckCircle2, XCircle, Send, Loader2, Plus, Trash2, Search, X } from 'lucide-react';

const DAY_OPTIONS = [
  'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar',
  'Hafta İçi', 'Hafta Sonu', 'Her Gün',
];

interface WorkingHour {
  id: string;
  day: string;
  open: string;
  close: string;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
}

const SOCIAL_ICONS = [
  { name: 'instagram', label: 'Instagram', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>' },
  { name: 'facebook', label: 'Facebook', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>' },
  { name: 'twitter', label: 'Twitter / X', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4l16 16M4 20L20 4"/></svg>' },
  { name: 'linkedin', label: 'LinkedIn', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>' },
  { name: 'youtube', label: 'YouTube', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>' },
  { name: 'whatsapp', label: 'WhatsApp', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' },
  { name: 'tiktok', label: 'TikTok', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>' },
  { name: 'pinterest', label: 'Pinterest', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.76 1.22-5.17 1.22-5.17s-.31-.62-.31-1.54c0-1.45.84-2.53 1.88-2.53.89 0 1.32.67 1.32 1.47 0 .89-.57 2.24-.86 3.48-.25 1.04.51 1.88 1.53 1.88 1.83 0 3.24-1.93 3.24-4.72 0-2.47-1.77-4.19-4.31-4.19-2.93 0-4.65 2.2-4.65 4.47 0 .88.34 1.83.76 2.35.08.1.09.19.07.29-.08.31-.25 1.04-.28 1.18-.04.19-.14.23-.32.14-1.19-.56-1.93-2.3-1.93-3.7 0-3.01 2.19-5.78 6.31-5.78 3.31 0 5.88 2.36 5.88 5.51 0 3.29-2.07 5.93-4.95 5.93-.97 0-1.87-.5-2.18-1.09l-.59 2.22c-.21.83-.79 1.86-1.18 2.49.89.27 1.83.42 2.81.42 5.52 0 10-4.48 10-10S17.52 2 12 2z"/></svg>' },
  { name: 'github', label: 'GitHub', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>' },
  { name: 'telegram', label: 'Telegram', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>' },
  { name: 'website', label: 'Website', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' },
];

function SocialIconPicker({ onSelect, onClose }: { onSelect: (icon: typeof SOCIAL_ICONS[0]) => void; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const filtered = SOCIAL_ICONS.filter((i) => i.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Sosyal Medya Seç</DialogTitle></DialogHeader>
        <div className="relative mb-3">
          <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8 h-8" placeholder="Ara..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="grid grid-cols-4 gap-2">
          {filtered.map((icon) => (
            <button
              key={icon.name}
              type="button"
              onClick={() => { onSelect(icon); onClose(); }}
              className="flex flex-col items-center gap-1 p-2 border rounded-lg hover:border-primary hover:bg-primary/5 transition-colors"
            >
              <span className="w-6 h-6 text-muted-foreground" dangerouslySetInnerHTML={{ __html: icon.svg }} />
              <span className="text-xs text-muted-foreground truncate w-full text-center">{icon.label}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      const data = res.data;
      setSettings(data);

      // Çalışma saatlerini parse et
      try {
        const wh = JSON.parse(data.working_hours || '[]');
        setWorkingHours(Array.isArray(wh) ? wh : []);
      } catch {
        setWorkingHours([]);
      }

      // Sosyal linkleri parse et
      try {
        const sl = JSON.parse(data.social_links || '[]');
        setSocialLinks(Array.isArray(sl) ? sl : []);
      } catch {
        setSocialLinks([]);
      }
    } catch {
      toast.error('Ayarlar yüklenemedi');
    }
  };

  const set = (key: string, value: string) => setSettings((s) => ({ ...s, [key]: value }));

  const handleSave = async (group: string) => {
    setLoading(true);
    try {
      const groupKeys: Record<string, string[]> = {
        general: [
          'site_name',
          'site_description',
          'site_url',
          'contact_email',
          'maintenance_mode',
          'maintenance_title',
          'maintenance_subtitle',
          'maintenance_description',
          'maintenance_image',
        ],
        appearance: ['logo', 'favicon', 'primary_color'],
        contact: ['address', 'phone', 'email', 'working_hours'],
        social: ['social_links'],
        code: ['head_code', 'body_code'],
        smtp: ['smtp_host', 'smtp_port', 'smtp_secure', 'smtp_user', 'smtp_pass', 'smtp_from_name', 'smtp_from_mail'],
      };
      const keys = groupKeys[group] || [];
      const payload = keys.map((key) => ({ key, value: settings[key] || '', group }));
      await api.post('/settings', payload);
      toast.success('Ayarlar kaydedildi');
    } catch {
      toast.error('Ayarlar kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleTestSmtp = async () => {
    if (!testEmail) { toast.error('Test email adresi girin'); return; }
    setTesting(true);
    setTestResult(null);
    try {
      await api.post('/mail/test', { to: testEmail });
      setTestResult({ success: true, message: `Test maili ${testEmail} adresine gönderildi` });
    } catch (err: any) {
      setTestResult({ success: false, message: err?.response?.data?.message || 'Bağlantı başarısız' });
    } finally {
      setTesting(false);
    }
  };

  // Çalışma saatleri
  const addWorkingHour = () => {
    const newWh = [...workingHours, { id: Date.now().toString(), day: 'Pazartesi', open: '09:00', close: '18:00' }];
    setWorkingHours(newWh);
    set('working_hours', JSON.stringify(newWh));
  };

  const updateWorkingHour = (id: string, key: keyof WorkingHour, value: string) => {
    const updated = workingHours.map((w) => w.id === id ? { ...w, [key]: value } : w);
    setWorkingHours(updated);
    set('working_hours', JSON.stringify(updated));
  };

  const removeWorkingHour = (id: string) => {
    const updated = workingHours.filter((w) => w.id !== id);
    setWorkingHours(updated);
    set('working_hours', JSON.stringify(updated));
  };

  // Sosyal linkler
  const addSocialLink = () => {
    const newLink: SocialLink = { id: Date.now().toString(), platform: '', url: '', icon: '' };
    setSocialLinks((prev) => [...prev, newLink]);
    setEditingSocialId(newLink.id);
    setShowIconPicker(true);
  };

  const updateSocialLink = (id: string, key: keyof SocialLink, value: string) => {
    const updated = socialLinks.map((s) => s.id === id ? { ...s, [key]: value } : s);
    setSocialLinks(updated);
    set('social_links', JSON.stringify(updated));
  };

  const removeSocialLink = (id: string) => {
    const updated = socialLinks.filter((s) => s.id !== id);
    setSocialLinks(updated);
    set('social_links', JSON.stringify(updated));
  };

  const handleSelectSocialIcon = (icon: typeof SOCIAL_ICONS[0]) => {
    if (!editingSocialId) return;
    const updated = socialLinks.map((s) =>
      s.id === editingSocialId ? { ...s, platform: icon.label, icon: icon.svg } : s
    );
    setSocialLinks(updated);
    set('social_links', JSON.stringify(updated));
    setEditingSocialId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Site Ayarları</h1>
        <p className="text-muted-foreground">Sitenizin genel ayarlarını yönetin</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="grid grid-cols-6 w-full">
          <TabsTrigger value="general">Genel</TabsTrigger>
          <TabsTrigger value="appearance">Görünüm</TabsTrigger>
          <TabsTrigger value="contact">İletişim</TabsTrigger>
          <TabsTrigger value="social">Sosyal Medya</TabsTrigger>
          <TabsTrigger value="smtp">
            SMTP
            {settings.smtp_host
              ? <Badge className="ml-1.5 h-4 px-1 text-xs bg-green-500">Aktif</Badge>
              : <Badge variant="outline" className="ml-1.5 h-4 px-1 text-xs">Yok</Badge>}
          </TabsTrigger>
          <TabsTrigger value="code">Kod</TabsTrigger>
        </TabsList>

        {/* Genel */}
        <TabsContent value="general">
          <Card>
            <CardHeader><CardTitle>Genel Ayarlar</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Site Adı</Label>
                <Input value={settings.site_name || ''} onChange={(e) => set('site_name', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Site Açıklaması</Label>
                <Input value={settings.site_description || ''} onChange={(e) => set('site_description', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Site URL</Label>
                <Input value={settings.site_url || ''} onChange={(e) => set('site_url', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>İletişim Email</Label>
                <Input value={settings.contact_email || ''} onChange={(e) => set('contact_email', e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={settings.maintenance_mode === 'true'} onCheckedChange={(v) => set('maintenance_mode', v.toString())} />
                <Label>Bakım Modu</Label>
              </div>
              <div className="space-y-2">
                <Label>Bakım Ekranı Başlık</Label>
                <Input
                  value={settings.maintenance_title || ''}
                  onChange={(e) => set('maintenance_title', e.target.value)}
                  placeholder="Bakim Modu Aktif"
                />
              </div>
              <div className="space-y-2">
                <Label>Bakım Ekranı Alt Başlık</Label>
                <Input
                  value={settings.maintenance_subtitle || ''}
                  onChange={(e) => set('maintenance_subtitle', e.target.value)}
                  placeholder="Kisa bir mola veriyoruz"
                />
              </div>
              <div className="space-y-2">
                <Label>Bakım Ekranı Açıklama</Label>
                <textarea
                  className="w-full min-h-[96px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={settings.maintenance_description || ''}
                  onChange={(e) => set('maintenance_description', e.target.value)}
                  placeholder="Sitemizi daha iyi hale getirmek icin calisiyoruz..."
                />
              </div>
              <div className="space-y-2">
                <Label>Bakım Ekranı Görsel</Label>
                <div className="flex gap-2">
                  <Input
                    value={settings.maintenance_image || ''}
                    onChange={(e) => set('maintenance_image', e.target.value)}
                    placeholder="Gorsel URL"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="maintenance-upload"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]; if (!file) return;
                      const formData = new FormData(); formData.append('file', file);
                      try {
                        const res = await api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                        set('maintenance_image', `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${res.data.filepath}`);
                        toast.success('Bakim gorseli yuklendi');
                      } catch { toast.error('Yukleme basarisiz'); }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={() => document.getElementById('maintenance-upload')?.click()}>
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Button onClick={() => handleSave('general')} disabled={loading}>Kaydet</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Görünüm */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader><CardTitle>Görünüm Ayarları</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex items-center gap-4">
                  {settings.logo && <img src={settings.logo} alt="Logo" className="h-12 object-contain border rounded p-1" />}
                  <div className="flex gap-2 flex-1">
                    <Input placeholder="Logo URL" value={settings.logo || ''} onChange={(e) => set('logo', e.target.value)} />
                    <input type="file" accept="image/*" className="hidden" id="logo-upload" onChange={async (e) => {
                      const file = e.target.files?.[0]; if (!file) return;
                      const formData = new FormData(); formData.append('file', file);
                      try {
                        const res = await api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                        set('logo', `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${res.data.filepath}`);
                        toast.success('Logo yüklendi');
                      } catch { toast.error('Yükleme başarısız'); }
                    }} />
                    <Button type="button" variant="outline" onClick={() => document.getElementById('logo-upload')?.click()}>
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Favicon</Label>
                <div className="flex items-center gap-4">
                  {settings.favicon && <img src={settings.favicon} alt="Favicon" className="h-8 w-8 object-contain border rounded p-1" />}
                  <div className="flex gap-2 flex-1">
                    <Input placeholder="Favicon URL" value={settings.favicon || ''} onChange={(e) => set('favicon', e.target.value)} />
                    <input type="file" accept="image/*" className="hidden" id="favicon-upload" onChange={async (e) => {
                      const file = e.target.files?.[0]; if (!file) return;
                      const formData = new FormData(); formData.append('file', file);
                      try {
                        const res = await api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                        set('favicon', `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${res.data.filepath}`);
                        toast.success('Favicon yüklendi');
                      } catch { toast.error('Yükleme başarısız'); }
                    }} />
                    <Button type="button" variant="outline" onClick={() => document.getElementById('favicon-upload')?.click()}>
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Birincil Renk</Label>
                <div className="flex gap-2">
                  <Input type="color" className="w-16 h-10 p-1 cursor-pointer" value={settings.primary_color || '#000000'} onChange={(e) => set('primary_color', e.target.value)} />
                  <Input value={settings.primary_color || ''} onChange={(e) => set('primary_color', e.target.value)} placeholder="#000000" />
                </div>
              </div>
              <Button onClick={() => handleSave('appearance')} disabled={loading}>Kaydet</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* İletişim */}
        <TabsContent value="contact">
          <Card>
            <CardHeader><CardTitle>İletişim Bilgileri</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'address', label: 'Adres' },
                { key: 'phone', label: 'Telefon' },
                { key: 'email', label: 'Email' },
              ].map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label>{field.label}</Label>
                  <Input value={settings[field.key] || ''} onChange={(e) => set(field.key, e.target.value)} />
                </div>
              ))}

              {/* Çalışma Saatleri */}
              <div className="space-y-3">
                <Label>Çalışma Saatleri</Label>
                <div className="space-y-2">
                  {workingHours.map((wh) => (
                    <div key={wh.id} className="flex items-center gap-2">
                      <Select value={wh.day} onValueChange={(v) => updateWorkingHour(wh.id, 'day', v)}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DAY_OPTIONS.map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        type="time"
                        value={wh.open}
                        onChange={(e) => updateWorkingHour(wh.id, 'open', e.target.value)}
                        className="w-32"
                      />
                      <Input
                        type="time"
                        value={wh.close}
                        onChange={(e) => updateWorkingHour(wh.id, 'close', e.target.value)}
                        className="w-32"
                      />
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeWorkingHour(wh.id)}>
                        <X className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addWorkingHour}
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />Ekle
                </button>
              </div>

              <Button onClick={() => handleSave('contact')} disabled={loading}>Kaydet</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sosyal Medya */}
        <TabsContent value="social">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Sosyal Medya</CardTitle>
                <Button size="sm" onClick={addSocialLink}>
                  <Plus className="h-4 w-4 mr-2" />Hesap Ekle
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {socialLinks.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                  Henüz sosyal medya hesabı eklenmedi
                </div>
              ) : (
                <div className="space-y-3">
                  {socialLinks.map((link) => (
                    <div key={link.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <button
                        type="button"
                        onClick={() => { setEditingSocialId(link.id); setShowIconPicker(true); }}
                        className="w-10 h-10 border-2 rounded-lg flex items-center justify-center hover:border-primary transition-colors flex-shrink-0 bg-gray-50 dark:bg-gray-800"
                      >
                        {link.icon
                          ? <span className="w-5 h-5 text-muted-foreground" dangerouslySetInnerHTML={{ __html: link.icon }} />
                          : <Plus className="h-4 w-4 text-muted-foreground" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-muted-foreground mb-1">{link.platform || 'Platform seçilmedi'}</p>
                        <Input
                          value={link.url}
                          onChange={(e) => updateSocialLink(link.id, 'url', e.target.value)}
                          placeholder="https://..."
                          className="h-8 text-sm"
                        />
                      </div>
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeSocialLink(link.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              <Button onClick={() => handleSave('social')} disabled={loading}>Kaydet</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SMTP */}
        <TabsContent value="smtp">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  SMTP Ayarları
                  {settings.smtp_host
                    ? <Badge className="bg-green-500"><CheckCircle2 className="h-3 w-3 mr-1" />Yapılandırıldı</Badge>
                    : <Badge variant="outline"><XCircle className="h-3 w-3 mr-1" />Yapılandırılmadı</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>SMTP Host</Label>
                    <Input value={settings.smtp_host || ''} onChange={(e) => set('smtp_host', e.target.value)} placeholder="mail.example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label>SMTP Port</Label>
                    <Input value={settings.smtp_port || ''} onChange={(e) => set('smtp_port', e.target.value)} placeholder="587" />
                  </div>
                  <div className="space-y-2">
                    <Label>Kullanıcı Adı</Label>
                    <Input value={settings.smtp_user || ''} onChange={(e) => set('smtp_user', e.target.value)} placeholder="info@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label>Şifre</Label>
                    <div className="relative">
                      <Input
                        type={showSmtpPass ? 'text' : 'password'}
                        value={settings.smtp_pass || ''}
                        onChange={(e) => set('smtp_pass', e.target.value)}
                        placeholder="••••••••"
                        className="pr-10"
                      />
                      <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowSmtpPass((v) => !v)}>
                        {showSmtpPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Gönderici Adı</Label>
                    <Input value={settings.smtp_from_name || ''} onChange={(e) => set('smtp_from_name', e.target.value)} placeholder="Site Adı" />
                  </div>
                  <div className="space-y-2">
                    <Label>Gönderici Email</Label>
                    <Input value={settings.smtp_from_mail || ''} onChange={(e) => set('smtp_from_mail', e.target.value)} placeholder="info@example.com" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={settings.smtp_secure === 'true'} onCheckedChange={(v) => set('smtp_secure', v.toString())} />
                  <Label>SSL/TLS (Port 465 için aktif edin)</Label>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <p className="font-medium">Önerilen Ayarlar:</p>
                  <p>Port 587 → SSL kapalı (STARTTLS)</p>
                  <p>Port 465 → SSL açık</p>
                  <p>Port 25 → Genellikle engellenir</p>
                </div>
                <Button onClick={() => handleSave('smtp')} disabled={loading}>Ayarları Kaydet</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Bağlantı Testi</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">SMTP ayarlarını kaydedin ve test maili göndererek bağlantıyı doğrulayın.</p>
                <div className="flex gap-2">
                  <Input value={testEmail} onChange={(e) => setTestEmail(e.target.value)} placeholder="test@example.com" type="email" className="max-w-xs" />
                  <Button onClick={handleTestSmtp} disabled={testing || !settings.smtp_host}>
                    {testing
                      ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Gönderiliyor...</>
                      : <><Send className="h-4 w-4 mr-2" />Test Gönder</>}
                  </Button>
                </div>
                {testResult && (
                  <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${testResult.success ? 'bg-green-50 dark:bg-green-900/20 text-green-700' : 'bg-red-50 dark:bg-red-900/20 text-red-700'}`}>
                    {testResult.success ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {testResult.message}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Kod */}
        <TabsContent value="code">
          <Card>
            <CardHeader><CardTitle>Kod Enjeksiyonu</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{'<head>'} içine eklenecek kod</Label>
                <textarea className="w-full h-32 p-3 text-sm border rounded-lg bg-background font-mono" value={settings.head_code || ''} onChange={(e) => set('head_code', e.target.value)} placeholder="<!-- Google Analytics, meta tags vs. -->" />
              </div>
              <div className="space-y-2">
                <Label>{'</body>'} öncesine eklenecek kod</Label>
                <textarea className="w-full h-32 p-3 text-sm border rounded-lg bg-background font-mono" value={settings.body_code || ''} onChange={(e) => set('body_code', e.target.value)} placeholder="<!-- Hotjar, chat widget vs. -->" />
              </div>
              <Button onClick={() => handleSave('code')} disabled={loading}>Kaydet</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {showIconPicker && (
        <SocialIconPicker
          onSelect={handleSelectSocialIcon}
          onClose={() => { setShowIconPicker(false); setEditingSocialId(null); }}
        />
      )}
    </div>
  );
}
