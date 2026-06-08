'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { X, Plus, Upload, Loader2, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import api from '@/lib/api';

const SECTION_DEFS = [
  { id: 'hero',       label: 'Hero' },
  { id: 'stats',      label: 'İstatistikler' },
  { id: 'about',      label: 'Hakkımızda' },
  { id: 'services',   label: 'Hizmetler' },
  { id: 'portfolio',  label: 'Projeler' },
  { id: 'blog',       label: 'Blog & Haberler' },
  { id: 'cta',        label: 'CTA Blokları' },
  { id: 'gallery',    label: 'Galeri (modül gerekli)' },
  { id: 'references', label: 'Referanslar' },
  { id: 'contact',    label: 'İletişim' },
];

type SectionConfig = { id: string; visible: boolean };

function parseSectionsConfig(raw?: string): SectionConfig[] {
  let saved: SectionConfig[] = [];
  try {
    const parsed = JSON.parse(raw || '');
    if (Array.isArray(parsed) && parsed.length > 0) saved = parsed;
  } catch {}

  if (saved.length === 0) {
    return SECTION_DEFS.map(s => ({ id: s.id, visible: true }));
  }

  // Kayıtlı config'de olmayan yeni section'ları sona ekle
  const savedIds = new Set(saved.map(s => s.id));
  const missing = SECTION_DEFS
    .filter(def => !savedIds.has(def.id))
    .map(def => ({ id: def.id, visible: true }));

  return [...saved, ...missing];
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

type UploadTarget = number | 'video' | 'about_image' | 'cta1_image' | 'cta2_image';

export default function HomeSections() {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<UploadTarget | null>(null);
  const [sections, setSections] = useState<Record<string, string>>({});
  const [slides, setSlides] = useState<string[]>(['']);
  const [sectionConfig, setSectionConfig] = useState<SectionConfig[]>(
    SECTION_DEFS.map(s => ({ id: s.id, visible: true }))
  );

  const slideInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const aboutImageInputRef = useRef<HTMLInputElement | null>(null);
  const cta1ImageInputRef = useRef<HTMLInputElement | null>(null);
  const cta2ImageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => { fetchSections(); }, []);

  const fetchSections = async () => {
    try {
      const res = await api.get('/pages/slug/anasayfa');
      const map: Record<string, string> = {};
      res.data.sections?.forEach((s: any) => { map[s.key] = s.value; });
      setSections(map);
      setSectionConfig(parseSectionsConfig(map.sections_config));
      try {
        const parsed = JSON.parse(map.hero_slides || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) setSlides(parsed);
        else if (map.hero_image) setSlides([map.hero_image]);
        else setSlides(['']);
      } catch {
        setSlides(map.hero_image ? [map.hero_image] : ['']);
      }
    } catch {
      setSections({});
      setSlides(['']);
    }
  };

  const set = (key: string, value: string) => setSections((s) => ({ ...s, [key]: value }));

  const heroType = sections.hero_type || 'slider';

  const updateSlide = (index: number, value: string) => {
    const updated = [...slides];
    updated[index] = value;
    setSlides(updated);
  };

  const removeSlide = (index: number) => setSlides(slides.filter((_, i) => i !== index));
  const addSlide = () => setSlides([...slides, '']);

  const uploadFile = async (file: File, target: UploadTarget) => {
    setUploading(target);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = `${API_BASE}${res.data.filepath}`;
      if (target === 'video') set('hero_video', url);
      else if (target === 'about_image') set('about_image', url);
      else if (target === 'cta1_image') set('cta1_image', url);
      else if (target === 'cta2_image') set('cta2_image', url);
      else updateSlide(target, url);
    } catch {
      toast.error('Yükleme başarısız');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        ...sections,
        hero_slides: JSON.stringify(slides.filter(Boolean)),
        sections_config: JSON.stringify(sectionConfig),
      };
      await api.put('/pages/slug/anasayfa/sections', { sections: payload, status: 'PUBLISHED' });
      toast.success('Kaydedildi');
    } catch {
      toast.error('Kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  /* ── küçük yardımcılar ── */
  const ImageField = ({
    label, sectionKey, inputRef,
  }: {
    label: string;
    sectionKey: string;
    inputRef: React.RefObject<HTMLInputElement | null>;
  }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={sections[sectionKey] || ''}
          onChange={(e) => set(sectionKey, e.target.value)}
          placeholder="https://... veya yükle →"
          className="flex-1"
        />
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={inputRef}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadFile(file, sectionKey as UploadTarget);
            e.target.value = '';
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          disabled={uploading === sectionKey}
          onClick={() => inputRef.current?.click()}
          title="Görsel yükle"
        >
          {uploading === sectionKey
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : <Upload className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );

  return (
    <Tabs defaultValue="hero">
      <TabsList className="grid grid-cols-6 w-full mb-6">
        <TabsTrigger value="hero">Hero</TabsTrigger>
        <TabsTrigger value="about">Hakkımızda</TabsTrigger>
        <TabsTrigger value="stats">İstatistikler</TabsTrigger>
        <TabsTrigger value="sections">Bölümler</TabsTrigger>
        <TabsTrigger value="cta">CTA</TabsTrigger>
        <TabsTrigger value="layout">Düzen</TabsTrigger>
      </TabsList>

      {/* ──────── HERO ──────── */}
      <TabsContent value="hero">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Hero Tipi</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {['slider', 'video'].map((type) => (
                  <button
                    key={type}
                    onClick={() => set('hero_type', type)}
                    className="flex-1 py-3 text-sm font-medium border transition-all duration-200 rounded-md"
                    style={{
                      backgroundColor: heroType === type ? '#000' : 'transparent',
                      color: heroType === type ? '#fff' : undefined,
                      borderColor: heroType === type ? '#000' : undefined,
                    }}
                  >
                    {type === 'slider' ? 'Görsel Slider' : 'Arka Plan Videosu'}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {heroType === 'slider' && (
            <Card>
              <CardHeader><CardTitle>Slider Görselleri</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">Birden fazla görsel ekleyebilirsiniz — slider otomatik geçiş yapar.</p>
                {slides.map((slide, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <div className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">{i + 1}</div>
                    <Input value={slide} onChange={(e) => updateSlide(i, e.target.value)} placeholder={`Görsel ${i + 1} URL`} className="flex-1" />
                    <input type="file" accept="image/*" className="hidden" ref={(el) => { slideInputRefs.current[i] = el; }}
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, i); e.target.value = ''; }} />
                    <Button variant="outline" size="icon" className="shrink-0" disabled={uploading === i} onClick={() => slideInputRefs.current[i]?.click()} title="Görsel yükle">
                      {uploading === i ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    </Button>
                    {slides.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => removeSlide(i)} className="shrink-0"><X className="h-4 w-4" /></Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addSlide} className="gap-2"><Plus className="h-4 w-4" />Görsel Ekle</Button>
              </CardContent>
            </Card>
          )}

          {heroType === 'video' && (
            <Card>
              <CardHeader><CardTitle>Arka Plan Videosu</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">Direkt MP4 veya WebM video linki girin. YouTube linkleri desteklenmez.</p>
                <div className="space-y-2">
                  <Label>Video URL</Label>
                  <div className="flex gap-2">
                    <Input value={sections.hero_video || ''} onChange={(e) => set('hero_video', e.target.value)} placeholder="https://example.com/hero.mp4" className="flex-1" />
                    <input type="file" accept="video/mp4,video/webm,video/ogg" className="hidden" ref={videoInputRef}
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'video'); e.target.value = ''; }} />
                    <Button variant="outline" size="icon" className="shrink-0" disabled={uploading === 'video'} onClick={() => videoInputRef.current?.click()} title="Video yükle">
                      {uploading === 'video' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>İçerik</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Ana Başlık</Label>
                <Input value={sections.hero_title || ''} onChange={(e) => set('hero_title', e.target.value)} placeholder="Profesyonel Çözümler" />
              </div>
              <div className="space-y-2">
                <Label>Alt Başlık <span className="text-xs text-muted-foreground font-normal">(başlığın üstündeki küçük metin)</span></Label>
                <Input value={sections.hero_subtitle || ''} onChange={(e) => set('hero_subtitle', e.target.value)} placeholder="Çözüm Ortağınız" />
              </div>
              <div className="space-y-2">
                <Label>Açıklama <span className="text-xs text-muted-foreground font-normal">(satır boşluğu için Enter kullanabilirsiniz)</span></Label>
                <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-20 resize-y"
                  value={sections.hero_description || ''} onChange={(e) => set('hero_description', e.target.value)} placeholder="Kısa açıklama metni" />
              </div>
              <div className="space-y-2">
                <Label>Kaydır Metni <span className="text-xs text-muted-foreground font-normal">(altta görünen metin)</span></Label>
                <Input value={sections.hero_scroll_text || ''} onChange={(e) => set('hero_scroll_text', e.target.value)} placeholder="Keşfet" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Buton Metni</Label>
                  <Input value={sections.hero_btn_primary || ''} onChange={(e) => set('hero_btn_primary', e.target.value)} placeholder="Daha Fazla" />
                </div>
                <div className="space-y-2">
                  <Label>Buton Linki</Label>
                  <Input value={sections.hero_btn_primary_url || ''} onChange={(e) => set('hero_btn_primary_url', e.target.value)} placeholder="/hakkimizda" />
                </div>
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ──────── HAKKIMIZDA ──────── */}
      <TabsContent value="about">
        <Card>
          <CardHeader><CardTitle>Hakkımızda Özeti</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Üst Etiket <span className="text-xs text-muted-foreground font-normal">(küçük üst metin)</span></Label>
              <Input value={sections.about_badge || ''} onChange={(e) => set('about_badge', e.target.value)} placeholder="Biz Kimiz?" />
            </div>
            <div className="space-y-2">
              <Label>Bölüm Başlığı</Label>
              <Input value={sections.about_title || ''} onChange={(e) => set('about_title', e.target.value)} placeholder="Hakkımızda" />
            </div>
            <div className="space-y-2">
              <Label>Açıklama <span className="text-xs text-muted-foreground font-normal">(satır boşluğu için Enter kullanabilirsiniz)</span></Label>
              <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[100px] resize-y"
                value={sections.about_description || ''} onChange={(e) => set('about_description', e.target.value)} />
            </div>
            <ImageField label="Görsel" sectionKey="about_image" inputRef={aboutImageInputRef} />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Buton Metni</Label>
                <Input value={sections.about_btn_text || ''} onChange={(e) => set('about_btn_text', e.target.value)} placeholder="Daha Fazla" />
              </div>
              <div className="space-y-2">
                <Label>Buton Linki</Label>
                <Input value={sections.about_btn_url || ''} onChange={(e) => set('about_btn_url', e.target.value)} placeholder="/hakkimizda" />
              </div>
            </div>
            <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ──────── İSTATİSTİKLER ──────── */}
      <TabsContent value="stats">
        <Card>
          <CardHeader><CardTitle>İstatistikler</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">Suffix: sayının yanına gelen ek (örn: +, k, %)</p>
            {[
              { label: 'Proje', numKey: 'stat_projects', suffKey: 'stat_projects_suffix', lblKey: 'stat_projects_label', numPh: '150', sfxPh: '+', lblPh: 'Tamamlanan Proje' },
              { label: 'Müşteri', numKey: 'stat_customers', suffKey: 'stat_customers_suffix', lblKey: 'stat_customers_label', numPh: '500', sfxPh: '+', lblPh: 'Mutlu Müşteri' },
              { label: 'Deneyim', numKey: 'stat_experience', suffKey: 'stat_experience_suffix', lblKey: 'stat_experience_label', numPh: '25', sfxPh: '', lblPh: 'Yıl Deneyim' },
              { label: 'Ekstra', numKey: 'stat_extra', suffKey: 'stat_extra_suffix', lblKey: 'stat_extra_label', numPh: '48', sfxPh: '', lblPh: 'Ödül' },
            ].map(({ label, numKey, suffKey, lblKey, numPh, sfxPh, lblPh }) => (
              <div key={numKey} className="border rounded-lg p-4 space-y-3">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Sayı</Label>
                    <Input value={sections[numKey] || ''} onChange={(e) => set(numKey, e.target.value)} placeholder={numPh} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Suffix</Label>
                    <Input value={sections[suffKey] || ''} onChange={(e) => set(suffKey, e.target.value)} placeholder={sfxPh} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Etiket</Label>
                    <Input value={sections[lblKey] || ''} onChange={(e) => set(lblKey, e.target.value)} placeholder={lblPh} />
                  </div>
                </div>
              </div>
            ))}
            <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ──────── BÖLÜMLER (Hizmetler / Projeler / Referanslar / Keywords) ──────── */}
      <TabsContent value="sections">
        <div className="space-y-6">

          {/* Hizmetler */}
          <Card>
            <CardHeader><CardTitle>Hizmetler Bölümü</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket <span className="text-xs text-muted-foreground font-normal">(başlık üstündeki küçük metin)</span></Label>
                <Input value={sections.services_eyebrow || ''} onChange={(e) => set('services_eyebrow', e.target.value)} placeholder="Uzmanlık Alanları" />
              </div>
              <div className="space-y-2">
                <Label>Başlık</Label>
                <Input value={sections.services_title || ''} onChange={(e) => set('services_title', e.target.value)} placeholder="Hizmetlerimiz" />
              </div>
              <div className="space-y-2">
                <Label>Alt Başlık <span className="text-xs text-muted-foreground font-normal">(başlığın altındaki italik kısım)</span></Label>
                <Input value={sections.services_subtitle || ''} onChange={(e) => set('services_subtitle', e.target.value)} placeholder="Hizmetler" />
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* Projeler */}
          <Card>
            <CardHeader><CardTitle>Projeler Bölümü</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.portfolio_eyebrow || ''} onChange={(e) => set('portfolio_eyebrow', e.target.value)} placeholder="Seçili Çalışmalar" />
              </div>
              <div className="space-y-2">
                <Label>Başlık</Label>
                <Input value={sections.portfolio_title || ''} onChange={(e) => set('portfolio_title', e.target.value)} placeholder="Projelerimiz" />
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* Blog */}
          <Card>
            <CardHeader><CardTitle>Blog Bölümü</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.blog_eyebrow || ''} onChange={(e) => set('blog_eyebrow', e.target.value)} placeholder="Güncel Yazılar" />
              </div>
              <div className="space-y-2">
                <Label>Başlık (düz kısım)</Label>
                <Input value={sections.blog_title || ''} onChange={(e) => set('blog_title', e.target.value)} placeholder="Blog &" />
              </div>
              <div className="space-y-2">
                <Label>Başlık (italik / altın kısım)</Label>
                <Input value={sections.blog_subtitle || ''} onChange={(e) => set('blog_subtitle', e.target.value)} placeholder="Haberler" />
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* İletişim */}
          <Card>
            <CardHeader><CardTitle>İletişim Bölümü</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.contact_eyebrow || ''} onChange={(e) => set('contact_eyebrow', e.target.value)} placeholder="Birlikte Çalışalım" />
              </div>
              <div className="space-y-2">
                <Label>Başlık (düz kısım)</Label>
                <Input value={sections.contact_title || ''} onChange={(e) => set('contact_title', e.target.value)} placeholder="İletişime" />
              </div>
              <div className="space-y-2">
                <Label>Başlık (italik / altın kısım)</Label>
                <Input value={sections.contact_subtitle || ''} onChange={(e) => set('contact_subtitle', e.target.value)} placeholder="Geçin" />
              </div>
              <div className="space-y-2">
                <Label>Form Shortcode</Label>
                <Input value={sections.contact_form_shortcode || ''} onChange={(e) => set('contact_form_shortcode', e.target.value)} placeholder='[form slug="iletisim-formu"]' />
                <p className="text-xs text-muted-foreground">Bu alan doluysa iletişim bölümünde seçilen form gösterilir.</p>
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* Anahtar Kelimeler Marquee */}
          <Card>
            <CardHeader><CardTitle>Anahtar Kelimeler Şeridi</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">Sayfada kayan kelime şeridi. Virgülle ayırın.</p>
              <div className="space-y-2">
                <Label>Kelimeler</Label>
                <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[72px] resize-y"
                  value={sections.keywords_list || ''} onChange={(e) => set('keywords_list', e.target.value)}
                  placeholder="Kreatif, Sanatsal, Minimalist, Fonksiyonel, Estetik, Mimari, Lüks, Zarif" />
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* Galeri */}
          <Card>
            <CardHeader><CardTitle>Galeri Bölümü <span className="text-xs font-normal text-muted-foreground">(galeri modülü aktif olmalı)</span></CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.gallery_eyebrow || ''} onChange={(e) => set('gallery_eyebrow', e.target.value)} placeholder="Galeri" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Başlık (düz kısım)</Label>
                  <Input value={sections.gallery_title || ''} onChange={(e) => set('gallery_title', e.target.value)} placeholder="Fotoğraf" />
                </div>
                <div className="space-y-2">
                  <Label>Başlık (italik / altın kısım)</Label>
                  <Input value={sections.gallery_subtitle || ''} onChange={(e) => set('gallery_subtitle', e.target.value)} placeholder="Galerisi" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Görüntüleme Düzeni</Label>
                <div className="flex gap-2">
                  {[
                    { value: 'grid', label: 'Grid (eşit yükseklik)' },
                    { value: 'masonry', label: 'Masonry (doğal boyut)' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => set('gallery_layout', opt.value)}
                      className="flex-1 py-2.5 text-sm font-medium border rounded-md transition-all duration-200"
                      style={{
                        backgroundColor: (sections.gallery_layout || 'grid') === opt.value ? '#000' : 'transparent',
                        color: (sections.gallery_layout || 'grid') === opt.value ? '#fff' : undefined,
                        borderColor: (sections.gallery_layout || 'grid') === opt.value ? '#000' : undefined,
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* Referanslar */}
          <Card>
            <CardHeader><CardTitle>Referanslar Şeridi</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">Referans logoları Referanslar yönetim ekranından eklenir. Burada sadece başlık ayarlanır.</p>
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.references_eyebrow || ''} onChange={(e) => set('references_eyebrow', e.target.value)} placeholder="Referanslarımız" />
              </div>
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ──────── CTA ──────── */}
      <TabsContent value="cta">
        <div className="space-y-6">

          {/* CTA Blok 1 */}
          <Card>
            <CardHeader><CardTitle>CTA Blok 1 (Sol metin, Sağ görsel)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.cta1_eyebrow || ''} onChange={(e) => set('cta1_eyebrow', e.target.value)} placeholder="Mimar Sultan Budak" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Başlık (düz)</Label>
                  <Input value={sections.cta1_title || ''} onChange={(e) => set('cta1_title', e.target.value)} placeholder="Fonksiyonel" />
                </div>
                <div className="space-y-2">
                  <Label>Başlık (italik / açık renk)</Label>
                  <Input value={sections.cta1_subtitle || ''} onChange={(e) => set('cta1_subtitle', e.target.value)} placeholder="mimari tasarımlar" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Açıklama</Label>
                <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[72px] resize-y"
                  value={sections.cta1_description || ''} onChange={(e) => set('cta1_description', e.target.value)}
                  placeholder="Estetikten ödün vermeden, ihtiyaçlara cevap veren çözümler sunuyoruz." />
              </div>
              <ImageField label="Görsel" sectionKey="cta1_image" inputRef={cta1ImageInputRef} />
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

          {/* CTA Blok 2 */}
          <Card>
            <CardHeader><CardTitle>CTA Blok 2 (Sol görsel, Sağ metin + buton)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Üst Etiket</Label>
                <Input value={sections.cta2_eyebrow || ''} onChange={(e) => set('cta2_eyebrow', e.target.value)} placeholder="Mimar Sultan Budak" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Başlık (düz)</Label>
                  <Input value={sections.cta2_title || ''} onChange={(e) => set('cta2_title', e.target.value)} placeholder="Mekânlarınızı" />
                </div>
                <div className="space-y-2">
                  <Label>Başlık (italik / açık renk)</Label>
                  <Input value={sections.cta2_subtitle || ''} onChange={(e) => set('cta2_subtitle', e.target.value)} placeholder="baştan yaratıyoruz." />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Açıklama</Label>
                <textarea className="w-full p-3 border rounded-lg text-sm bg-background min-h-[72px] resize-y"
                  value={sections.cta2_description || ''} onChange={(e) => set('cta2_description', e.target.value)}
                  placeholder="Mekânlara şıklık, zarafet ve fonksiyon kazandırıyoruz." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Buton Metni</Label>
                  <Input value={sections.cta2_btn_text || ''} onChange={(e) => set('cta2_btn_text', e.target.value)} placeholder="Bize Ulaşın" />
                </div>
                <div className="space-y-2">
                  <Label>Buton Linki</Label>
                  <Input value={sections.cta2_btn_url || ''} onChange={(e) => set('cta2_btn_url', e.target.value)} placeholder="/iletisim" />
                </div>
              </div>
              <ImageField label="Görsel" sectionKey="cta2_image" inputRef={cta2ImageInputRef} />
              <Button onClick={handleSave} disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </CardContent>
          </Card>

        </div>
      </TabsContent>
      {/* ──────── DÜZEN ──────── */}
      <TabsContent value="layout">
        <Card>
          <CardHeader>
            <CardTitle>Bölüm Sıralaması &amp; Görünürlük</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Bölümleri göster/gizle veya sürükle okları ile sıralamayı değiştir. Kaydet butonuna basmayı unutma.
            </p>
            {sectionConfig.map((sc, i) => {
              const def = SECTION_DEFS.find(d => d.id === sc.id);
              if (!def) return null;
              const move = (dir: -1 | 1) => {
                const next = [...sectionConfig];
                const target = i + dir;
                if (target < 0 || target >= next.length) return;
                [next[i], next[target]] = [next[target], next[i]];
                setSectionConfig(next);
              };
              const toggle = () => {
                setSectionConfig(prev => prev.map((s, idx) => idx === i ? { ...s, visible: !s.visible } : s));
              };
              return (
                <div
                  key={sc.id}
                  className="flex items-center gap-3 px-4 py-3 border rounded-lg"
                  style={{ opacity: sc.visible ? 1 : 0.45 }}
                >
                  <span className="flex-1 text-sm font-medium">{def.label}</span>
                  <button
                    onClick={toggle}
                    title={sc.visible ? 'Gizle' : 'Göster'}
                    className="p-1.5 rounded hover:bg-muted transition-colors"
                  >
                    {sc.visible
                      ? <Eye className="h-4 w-4 text-primary" />
                      : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                  </button>
                  <button
                    onClick={() => move(-1)}
                    disabled={i === 0}
                    className="p-1.5 rounded hover:bg-muted transition-colors disabled:opacity-30"
                    title="Yukarı taşı"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => move(1)}
                    disabled={i === sectionConfig.length - 1}
                    className="p-1.5 rounded hover:bg-muted transition-colors disabled:opacity-30"
                    title="Aşağı taşı"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
            <Button onClick={handleSave} disabled={loading} className="mt-2">
              {loading ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

    </Tabs>
  );
}
