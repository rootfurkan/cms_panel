'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import RichEditor from '@/components/editor/RichEditor';
import { toast } from 'sonner';
import { ArrowLeft, Upload, X, Calendar } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

interface Category {
  id: number;
  name: string;
  parentId?: number | null;
}

export default function EditPostPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const imageRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    status: 'DRAFT',
    featuredImage: '',
    categoryIds: [] as number[],
    scheduledAt: '',
    seoMeta: { metaTitle: '', metaDesc: '' },
  });

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
    api.get(`/posts/${id}`).then((res) => {
      const post = res.data;
      const scheduledAt = post.scheduledAt
        ? new Date(post.scheduledAt).toISOString().slice(0, 16)
        : '';
      setForm({
        title: post.title,
        slug: post.slug,
        content: post.content,
        excerpt: post.excerpt || '',
        status: post.status,
        featuredImage: post.featuredImage || '',
        categoryIds: post.categories.map((c: any) => c.category.id),
        scheduledAt,
        seoMeta: {
          metaTitle: post.seoMeta?.metaTitle || '',
          metaDesc: post.seoMeta?.metaDesc || '',
        },
      });
      if (scheduledAt) setShowSchedule(true);
    });
  }, [id]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${res.data.filepath}`;
      setForm((f) => ({ ...f, featuredImage: url }));
      toast.success('Görsel yüklendi');
    } catch {
      toast.error('Görsel yüklenemedi');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data: any = { ...form };
      if (form.scheduledAt) {
        data.status = 'SCHEDULED';
        data.scheduledAt = new Date(form.scheduledAt).toISOString();
      } else {
        data.scheduledAt = null;
      }
      await api.put(`/posts/${id}`, data);
      toast.success('Yazı güncellendi');
      router.push('/dashboard/posts');
    } catch {
      toast.error('Yazı güncellenemedi');
    } finally {
      setLoading(false);
    }
  };

  const topLevel = categories.filter((c) => !c.parentId);
  const children = (parentId: number) => categories.filter((c) => c.parentId === parentId);

  const toggleCategory = (id: number) => {
    setForm((f) => ({
      ...f,
      categoryIds: f.categoryIds.includes(id)
        ? f.categoryIds.filter((cid) => cid !== id)
        : [...f.categoryIds, id],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/posts">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Yazı Düzenle</h1>
          <p className="text-muted-foreground">Yazıyı düzenleyin</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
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
              <div className="space-y-2">
                <Label>İçerik</Label>
                <RichEditor
                  content={form.content}
                  onChange={(content) => setForm((f) => ({ ...f, content }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Özet</Label>
                <textarea
                  className="w-full p-3 border rounded-lg text-sm bg-background min-h-[80px]"
                  value={form.excerpt}
                  onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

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
                <textarea
                  className="w-full p-3 border rounded-lg text-sm bg-background min-h-[80px]"
                  value={form.seoMeta.metaDesc}
                  onChange={(e) => setForm((f) => ({ ...f, seoMeta: { ...f.seoMeta, metaDesc: e.target.value } }))}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Yayın Ayarları</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Durum</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => {
                    setForm((f) => ({ ...f, status: v }));
                    if (v !== 'SCHEDULED') setShowSchedule(false);
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Taslak</SelectItem>
                    <SelectItem value="PUBLISHED">Yayında</SelectItem>
                    <SelectItem value="SCHEDULED">Planlandı</SelectItem>
                    <SelectItem value="ARCHIVED">Arşiv</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                  onClick={() => setShowSchedule((v) => !v)}
                >
                  <Calendar className="h-4 w-4" />
                  {showSchedule ? 'Planlamayı İptal Et' : 'Yayını Planla'}
                </button>
                {showSchedule && (
                  <div className="space-y-2 p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                    <Label>Yayın Tarihi ve Saati</Label>
                    <Input
                      type="datetime-local"
                      value={form.scheduledAt}
                      onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))}
                    />
                    <p className="text-xs text-muted-foreground">Seçilen tarih ve saatte otomatik yayınlanır.</p>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Kaydediliyor...' : 'Güncelle'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Öne Çıkan Görsel</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              {form.featuredImage ? (
                <div className="relative">
                  <img src={form.featuredImage} alt="Öne çıkan görsel" className="w-full rounded-lg object-cover max-h-48" />
                  <button
                    type="button"
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                    onClick={() => setForm((f) => ({ ...f, featuredImage: '' }))}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
                  onClick={() => imageRef.current?.click()}
                >
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {uploadingImage ? 'Yükleniyor...' : 'Yüklemek için görseli sürükleyip bırakın veya buraya tıklayarak görsel seçin..'}
                  </p>
                </div>
              )}
              {!form.featuredImage && (
                <Button type="button" variant="outline" className="w-full" onClick={() => imageRef.current?.click()} disabled={uploadingImage}>
                  <Upload className="h-4 w-4 mr-2" />
                  Görsel Seç
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Kategoriler:</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {topLevel.map((cat) => (
                  <div key={cat.id}>
                    <label className="flex items-center gap-2 cursor-pointer py-0.5">
                      <input
                        type="checkbox"
                        checked={form.categoryIds.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                        className="rounded"
                      />
                      <span className="text-sm font-medium">{cat.name}</span>
                    </label>
                    {children(cat.id).map((child) => (
                      <label key={child.id} className="flex items-center gap-2 cursor-pointer py-0.5 ml-4">
                        <input
                          type="checkbox"
                          checked={form.categoryIds.includes(child.id)}
                          onChange={() => toggleCategory(child.id)}
                          className="rounded"
                        />
                        <span className="text-sm text-muted-foreground">{child.name}</span>
                      </label>
                    ))}
                  </div>
                ))}
                {categories.length === 0 && (
                  <p className="text-sm text-muted-foreground">Kategori bulunamadı</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}