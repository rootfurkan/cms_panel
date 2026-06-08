'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye, EyeOff, ChevronUp, ChevronDown, Upload, Loader2 } from 'lucide-react';
import api from '@/lib/api';

const WIDGET_DEFS = [
  { id: 'search',       label: 'Arama' },
  { id: 'recent_posts', label: 'Son Yazılar' },
  { id: 'categories',   label: 'Kategoriler' },
  { id: 'tags',         label: 'Etiketler' },
  { id: 'about',        label: 'Hakkında Widget' },
];

type WidgetConfig = { id: string; visible: boolean };

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

function parseWidgetConfig(raw?: string): WidgetConfig[] {
  let saved: WidgetConfig[] = [];
  try {
    const parsed = JSON.parse(raw || '');
    if (Array.isArray(parsed) && parsed.length > 0) saved = parsed;
  } catch {}

  if (saved.length === 0) return WIDGET_DEFS.map(w => ({ id: w.id, visible: true }));

  const savedIds = new Set(saved.map(w => w.id));
  const missing = WIDGET_DEFS
    .filter(def => !savedIds.has(def.id))
    .map(def => ({ id: def.id, visible: true }));

  return [...saved, ...missing];
}

export default function SidebarSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig[]>(
    WIDGET_DEFS.map(w => ({ id: w.id, visible: true }))
  );
  const [settings, setSettings] = useState<Record<string, string>>({});
  const aboutImageRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings/group/sidebar');
      const map: Record<string, string> = {};
      (res.data as any[]).forEach((s: any) => { map[s.key] = s.value; });
      setSettings(map);
      setWidgetConfig(parseWidgetConfig(map.sidebar_widgets_config));
    } catch {
      // No sidebar settings yet, use defaults
    }
  };

  const set = (key: string, value: string) => setSettings(s => ({ ...s, [key]: value }));

  const toggleWidget = (id: string) => {
    setWidgetConfig(cfg => cfg.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  };

  const moveWidget = (id: string, dir: -1 | 1) => {
    setWidgetConfig(cfg => {
      const idx = cfg.findIndex(w => w.id === id);
      const next = idx + dir;
      if (next < 0 || next >= cfg.length) return cfg;
      const arr = [...cfg];
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      return arr;
    });
  };

  const uploadAboutImage = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set('sidebar_about_image', `${API_BASE}${res.data.filepath}`);
    } catch {
      toast.error('Görsel yüklenemedi');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = [
        { key: 'sidebar_widgets_config', value: JSON.stringify(widgetConfig), group: 'sidebar' },
        { key: 'sidebar_search_title',       value: settings.sidebar_search_title       || 'Ara',           group: 'sidebar' },
        { key: 'sidebar_recent_posts_title', value: settings.sidebar_recent_posts_title || 'Son Yazılar',   group: 'sidebar' },
        { key: 'sidebar_recent_posts_count', value: settings.sidebar_recent_posts_count || '5',             group: 'sidebar' },
        { key: 'sidebar_categories_title',   value: settings.sidebar_categories_title   || 'Kategoriler',  group: 'sidebar' },
        { key: 'sidebar_tags_title',         value: settings.sidebar_tags_title         || 'Etiketler',    group: 'sidebar' },
        { key: 'sidebar_about_title',        value: settings.sidebar_about_title        || '',              group: 'sidebar' },
        { key: 'sidebar_about_text',         value: settings.sidebar_about_text         || '',              group: 'sidebar' },
        { key: 'sidebar_about_image',        value: settings.sidebar_about_image        || '',              group: 'sidebar' },
      ];
      await api.post('/settings', payload);
      toast.success('Sidebar ayarları kaydedildi');
    } catch {
      toast.error('Kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sidebar Ayarları</h1>
          <p className="text-muted-foreground text-sm">Blog sayfalarında görünen yan panel widget sistemi</p>
        </div>
        <Button onClick={handleSave} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Kaydet
        </Button>
      </div>

      {/* Widget Sıralama & Görünürlük */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Widget Sırası & Görünürlük</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {widgetConfig.map((w, i) => {
            const def = WIDGET_DEFS.find(d => d.id === w.id);
            if (!def) return null;
            return (
              <div
                key={w.id}
                className="flex items-center gap-3 px-4 py-3 rounded-lg border bg-background"
              >
                <span className="text-xs text-muted-foreground w-5 text-center">{i + 1}</span>
                <span className="flex-1 text-sm font-medium">{def.label}</span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7"
                    onClick={() => moveWidget(w.id, -1)} disabled={i === 0}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7"
                    onClick={() => moveWidget(w.id, 1)} disabled={i === widgetConfig.length - 1}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7"
                    onClick={() => toggleWidget(w.id)}
                  >
                    {w.visible
                      ? <Eye className="h-4 w-4 text-green-500" />
                      : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Widget Başlıkları */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Widget Başlıkları</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Arama Başlığı</Label>
            <Input
              value={settings.sidebar_search_title || ''}
              placeholder="Ara"
              onChange={e => set('sidebar_search_title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Son Yazılar Başlığı</Label>
            <Input
              value={settings.sidebar_recent_posts_title || ''}
              placeholder="Son Yazılar"
              onChange={e => set('sidebar_recent_posts_title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Son Yazı Sayısı</Label>
            <Input
              type="number"
              min="1" max="10"
              value={settings.sidebar_recent_posts_count || '5'}
              onChange={e => set('sidebar_recent_posts_count', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Kategoriler Başlığı</Label>
            <Input
              value={settings.sidebar_categories_title || ''}
              placeholder="Kategoriler"
              onChange={e => set('sidebar_categories_title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Etiketler Başlığı</Label>
            <Input
              value={settings.sidebar_tags_title || ''}
              placeholder="Etiketler"
              onChange={e => set('sidebar_tags_title', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Hakkında Widget İçeriği */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hakkında Widget İçeriği</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Başlık</Label>
            <Input
              value={settings.sidebar_about_title || ''}
              placeholder="Hakkımızda"
              onChange={e => set('sidebar_about_title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Açıklama</Label>
            <Textarea
              rows={4}
              value={settings.sidebar_about_text || ''}
              placeholder="Kısa tanıtım metni..."
              onChange={e => set('sidebar_about_text', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Görsel</Label>
            <div className="flex items-center gap-3">
              {settings.sidebar_about_image && (
                <img
                  src={settings.sidebar_about_image}
                  alt=""
                  className="h-20 w-32 object-cover rounded-lg border"
                />
              )}
              <input
                ref={aboutImageRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => { if (e.target.files?.[0]) uploadAboutImage(e.target.files[0]); }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => aboutImageRef.current?.click()}
                disabled={uploading}
              >
                {uploading
                  ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  : <Upload className="h-4 w-4 mr-2" />}
                Görsel Seç
              </Button>
              {settings.sidebar_about_image && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => set('sidebar_about_image', '')}
                >
                  Kaldır
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
