'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Loader2, RotateCcw, ExternalLink } from 'lucide-react';

interface ThemeSettings {
  theme_primary: string;
  theme_dark: string;
  theme_bg: string;
  theme_bg_alt: string;
  theme_bg_dark: string;
  theme_text: string;
  theme_text_muted: string;
  theme_text_dark: string;
  theme_font_heading: string;
  theme_font_body: string;
  theme_google_fonts: string;
}

const DEFAULTS: ThemeSettings = {
  theme_primary: '#b8955a',
  theme_dark: '#0a0a0a',
  theme_bg: '#f2ede6',
  theme_bg_alt: '#f7f4ef',
  theme_bg_dark: '#0a0a0a',
  theme_text: '#5a4a3a',
  theme_text_muted: '#8c7b6b',
  theme_text_dark: '#2a1f14',
  theme_font_heading: "'DM Serif Display', Georgia, serif",
  theme_font_body: "'Outfit', system-ui, sans-serif",
  theme_google_fonts: '',
};

export default function ThemePage() {
  const [form, setForm] = useState<ThemeSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings/group/theme')
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data)) {
          const map: Record<string, string> = {};
          data.forEach((s: { key: string; value: string }) => { map[s.key] = s.value; });
          setForm((prev) => ({ ...prev, ...map }));
        } else if (data && typeof data === 'object') {
          setForm((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = (key: keyof ThemeSettings, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const reset = (key: keyof ThemeSettings) =>
    setForm((prev) => ({ ...prev, [key]: DEFAULTS[key] }));

  const saveTab = async (keys: (keyof ThemeSettings)[]) => {
    setSaving(true);
    try {
      const payload = keys.map((key) => ({ key, value: form[key], group: 'theme' }));
      await api.post('/settings', payload);
      toast.success('Kaydedildi');
    } catch {
      toast.error('Kayıt başarısız');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const colorKeys: (keyof ThemeSettings)[] = [
    'theme_primary', 'theme_dark', 'theme_bg', 'theme_bg_alt',
    'theme_bg_dark', 'theme_text', 'theme_text_muted', 'theme_text_dark',
  ];

  const typographyKeys: (keyof ThemeSettings)[] = [
    'theme_font_heading', 'theme_font_body', 'theme_google_fonts',
  ];

  const colorLabels: Record<string, string> = {
    theme_primary: 'Ana Renk (Primary)',
    theme_dark: 'Koyu Renk (Dark)',
    theme_bg: 'Arka Plan (BG)',
    theme_bg_alt: 'Alternatif Arka Plan (BG Alt)',
    theme_bg_dark: 'Koyu Arka Plan (BG Dark)',
    theme_text: 'Metin Rengi (Text)',
    theme_text_muted: 'Soluk Metin (Text Muted)',
    theme_text_dark: 'Koyu Metin (Text Dark)',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tema Ayarları</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Sitenin renk ve tipografi ayarlarını buradan yönetin. Değişiklikler anlık olarak uygulanır.
        </p>
      </div>

      <Tabs defaultValue="colors">
        <TabsList>
          <TabsTrigger value="colors">Renkler</TabsTrigger>
          <TabsTrigger value="typography">Tipografi</TabsTrigger>
          <TabsTrigger value="preview">Önizleme</TabsTrigger>
        </TabsList>

        {/* RENKLER */}
        <TabsContent value="colors" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Renk Paleti</CardTitle>
              <CardDescription>
                Renk kutusuna tıklayarak renk seçici açabilir ya da hex kodunu doğrudan yazabilirsiniz.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {colorKeys.map((key) => (
                  <div key={key} className="space-y-2">
                    <Label className="text-sm font-medium">{colorLabels[key]}</Label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={form[key]}
                        onChange={(e) => set(key, e.target.value)}
                        className="w-10 h-10 rounded border cursor-pointer p-0.5"
                        title="Renk seç"
                      />
                      <Input
                        value={form[key]}
                        onChange={(e) => set(key, e.target.value)}
                        className="font-mono text-sm flex-1"
                        placeholder="#000000"
                        maxLength={7}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => reset(key)}
                        title="Varsayılana sıfırla"
                        className="shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="h-2 rounded-full" style={{ backgroundColor: form[key] }} />
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t">
                <Button onClick={() => saveTab(colorKeys)} disabled={saving} className="w-full sm:w-auto">
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Renkleri Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Renk şeridi önizleme */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">Renk Önizlemesi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                {colorKeys.map((key) => (
                  <div key={key} className="space-y-1 text-center">
                    <div className="h-12 rounded border" style={{ backgroundColor: form[key] }} />
                    <p className="text-[10px] text-muted-foreground truncate">{form[key]}</p>
                    <p className="text-[9px] text-muted-foreground/60 truncate leading-tight">
                      {key.replace('theme_', '').replace(/_/g, ' ')}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TİPOGRAFİ */}
        <TabsContent value="typography" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Yazı Tipi Ayarları</CardTitle>
              <CardDescription>
                Başlık ve metin fontlarını ayarlayın. Google Fonts URL ekleyerek özel font kullanabilirsiniz.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              <div className="space-y-2">
                <Label>Başlık Fontu (--font-heading)</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.theme_font_heading}
                    onChange={(e) => set('theme_font_heading', e.target.value)}
                    placeholder="'DM Serif Display', Georgia, serif"
                    className="font-mono text-sm"
                  />
                  <Button variant="ghost" size="icon" onClick={() => reset('theme_font_heading')} title="Varsayılana sıfırla">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </div>
                {form.theme_font_heading && (
                  <p
                    className="text-2xl mt-2 p-3 border rounded"
                    style={{ fontFamily: form.theme_font_heading }}
                  >
                    Mimarlık & Tasarım — Architecture & Design
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Metin Fontu (--font-body)</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.theme_font_body}
                    onChange={(e) => set('theme_font_body', e.target.value)}
                    placeholder="'Outfit', system-ui, sans-serif"
                    className="font-mono text-sm"
                  />
                  <Button variant="ghost" size="icon" onClick={() => reset('theme_font_body')} title="Varsayılana sıfırla">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </div>
                {form.theme_font_body && (
                  <p
                    className="text-sm mt-2 p-3 border rounded leading-relaxed"
                    style={{ fontFamily: form.theme_font_body }}
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mimari tasarımın gücü, detaylarda gizlidir.
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t">
                <Label>Google Fonts Import URL</Label>
                <p className="text-xs text-muted-foreground">
                  Google Fonts sitesinden &quot;Embed&quot; seçeneğindeki &lt;link&gt; href değerini buraya yapıştırın.
                </p>
                <div className="flex gap-2">
                  <Input
                    value={form.theme_google_fonts}
                    onChange={(e) => set('theme_google_fonts', e.target.value)}
                    placeholder="https://fonts.googleapis.com/css2?family=..."
                    className="text-sm"
                  />
                  {form.theme_google_fonts && (
                    <Button variant="ghost" size="icon" asChild>
                      <a href={form.theme_google_fonts} target="_blank" rel="noopener noreferrer" title="Linki aç">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Örnek:{' '}
                  <code className="bg-muted px-1 rounded text-xs">
                    https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;1,400&display=swap
                  </code>
                </p>
              </div>

              <div className="pt-4 border-t">
                <Button onClick={() => saveTab(typographyKeys)} disabled={saving} className="w-full sm:w-auto">
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Tipografiyi Kaydet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ÖNİZLEME */}
        <TabsContent value="preview" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Canlı Önizleme</CardTitle>
              <CardDescription>Seçilen renk ve fontları aşağıda önizleyebilirsiniz.</CardDescription>
            </CardHeader>
            <CardContent>
              {form.theme_google_fonts && (
                // eslint-disable-next-line @next/next/no-page-custom-font
                <link rel="stylesheet" href={form.theme_google_fonts} />
              )}

              <div className="rounded-lg overflow-hidden border" style={{ fontFamily: form.theme_font_body }}>
                {/* Nav */}
                <div
                  className="px-8 py-4 flex items-center justify-between"
                  style={{ backgroundColor: form.theme_bg, borderBottom: `1px solid ${form.theme_primary}33` }}
                >
                  <span
                    className="text-xl tracking-widest font-bold"
                    style={{ fontFamily: form.theme_font_heading, color: form.theme_dark, letterSpacing: '0.15em' }}
                  >
                    LOGO
                  </span>
                  <div className="flex gap-6">
                    {['Hakkımızda', 'Hizmetler', 'Projeler', 'İletişim'].map((l) => (
                      <span key={l} className="text-xs tracking-widest uppercase" style={{ color: form.theme_dark }}>
                        {l}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Hero */}
                <div className="px-8 py-16 text-center" style={{ backgroundColor: form.theme_dark }}>
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <span className="h-px w-8 block" style={{ backgroundColor: form.theme_primary }} />
                    <span className="text-xs tracking-widest uppercase font-medium" style={{ color: form.theme_primary }}>
                      Hoş Geldiniz
                    </span>
                    <span className="h-px w-8 block" style={{ backgroundColor: form.theme_primary }} />
                  </div>
                  <h1
                    className="text-5xl mb-4"
                    style={{ fontFamily: form.theme_font_heading, color: 'white', lineHeight: 1.1 }}
                  >
                    Mimarlık &amp; <em style={{ color: form.theme_primary }}>Tasarım</em>
                  </h1>
                  <p className="text-sm max-w-lg mx-auto" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    Modern mimarlık anlayışı ile geleceği şekillendiriyoruz.
                  </p>
                  <button
                    className="mt-6 text-xs tracking-widest uppercase px-8 py-3 border font-medium"
                    style={{ borderColor: form.theme_primary, color: form.theme_primary, backgroundColor: 'transparent' }}
                  >
                    Keşfet
                  </button>
                </div>

                {/* Cards */}
                <div className="px-8 py-10" style={{ backgroundColor: form.theme_bg }}>
                  <div className="grid grid-cols-3 gap-6">
                    {['Mimarlık', 'İç Tasarım', 'Restorasyon'].map((s, i) => (
                      <div
                        key={s}
                        className="p-5 border"
                        style={{ borderColor: `${form.theme_primary}33`, backgroundColor: `${form.theme_primary}08` }}
                      >
                        <div className="text-xs font-mono mb-3 opacity-50" style={{ color: form.theme_primary }}>
                          0{i + 1}
                        </div>
                        <h3 className="text-base mb-2" style={{ fontFamily: form.theme_font_heading, color: form.theme_dark }}>
                          {s}
                        </h3>
                        <p className="text-xs leading-relaxed" style={{ color: form.theme_text_muted }}>
                          Profesyonel tasarım hizmetleri ile hayallerinizi gerçeğe dönüştürüyoruz.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div
                  className="px-8 py-4 flex items-center justify-between"
                  style={{ backgroundColor: form.theme_dark, borderTop: `1px solid ${form.theme_primary}22` }}
                >
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
                    © 2025 Site Adı. Tüm hakları saklıdır.
                  </span>
                  <span className="text-xs" style={{ color: form.theme_primary }}>
                    Mimarlık & Tasarım
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
