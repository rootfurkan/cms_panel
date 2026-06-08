'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import dynamic from 'next/dynamic';

const RichEditor = dynamic(() => import('@/components/editor/RichEditor'), { ssr: false });

// Bu slug'lar özel editörle yönetilir
const SPECIAL_SLUGS: Record<string, { label: string; editorKey: string }> = {
  anasayfa: { label: 'Anasayfa', editorKey: 'home' },
  hakkimizda: { label: 'Hakkımızda', editorKey: 'about' },
  iletisim: { label: 'İletişim', editorKey: 'contact' },
  projeler: { label: 'Projeler', editorKey: 'portfolio' },
  hizmetler: { label: 'Hizmetler', editorKey: 'services' },
};

export default function EditPagePage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    status: 'DRAFT',
    seoMeta: { metaTitle: '', metaDesc: '' },
  });
  const [content, setContent] = useState('');

  const isSpecial = SPECIAL_SLUGS[form.slug];

  useEffect(() => {
    api.get(`/pages/${id}`).then((res) => {
      const page = res.data;
      const contentSection = page.sections?.find((s: any) => s.key === 'content');
      setForm({
        title: page.title,
        slug: page.slug,
        status: page.status,
        seoMeta: {
          metaTitle: page.seoMeta?.metaTitle || '',
          metaDesc: page.seoMeta?.metaDesc || '',
        },
      });
      setContent(contentSection?.value || '');
    }).finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Özel sayfalar için sections gönderilmez — mevcut section'lar korunur
      const payload = isSpecial
        ? { ...form }
        : { ...form, sections: { content } };
      await api.put(`/pages/${id}`, payload);
      toast.success('Sayfa güncellendi');
      router.push('/dashboard/pages');
    } catch {
      toast.error('Sayfa güncellenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-center py-16 text-muted-foreground">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/pages">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Sayfa Düzenle</h1>
          <p className="text-muted-foreground">/{form.slug}</p>
        </div>
      </div>

      {/* Özel sayfalar için uyarı */}
      {isSpecial && (
        <Card className="border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-3">
              <strong>{isSpecial.label}</strong> sayfası özel bir bölüm editörüne sahiptir.
              İçerik düzenlemek için Sayfa Editörü&apos;nü kullanın.
            </p>
            <Link href={`/dashboard/pages/editor?page=${isSpecial.editorKey}`}>
              <Button size="sm" variant="outline" className="gap-2">
                <ExternalLink className="h-3.5 w-3.5" />
                {isSpecial.label} Editörünü Aç
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* Başlık & Slug */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label>Başlık</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* İçerik editörü — sadece özel olmayan sayfalar */}
          {!isSpecial && (
            <Card>
              <CardHeader><CardTitle>İçerik</CardTitle></CardHeader>
              <CardContent>
                <RichEditor
                  content={content}
                  onChange={setContent}
                  placeholder="Sayfa içeriğini buraya yazın..."
                />
              </CardContent>
            </Card>
          )}

          {/* SEO */}
          <Card>
            <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Meta Başlık</Label>
                <Input
                  value={form.seoMeta.metaTitle}
                  onChange={(e) => setForm((f) => ({ ...f, seoMeta: { ...f.seoMeta, metaTitle: e.target.value } }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Meta Açıklama</Label>
                <Input
                  value={form.seoMeta.metaDesc}
                  onChange={(e) => setForm((f) => ({ ...f, seoMeta: { ...f.seoMeta, metaDesc: e.target.value } }))}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Yayın Ayarları</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Durum</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Taslak</SelectItem>
                    <SelectItem value="PUBLISHED">Yayında</SelectItem>
                    <SelectItem value="ARCHIVED">Arşiv</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Kaydediliyor...' : 'Güncelle'}
              </Button>
              <a
                href={`${process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3004'}${form.slug === 'anasayfa' ? '/' : `/${form.slug}`}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button type="button" variant="outline" className="w-full gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Önizleme
                </Button>
              </a>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
