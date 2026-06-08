'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Pencil, Trash2, Upload, X, FolderOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import RichEditor from '@/components/editor/RichEditor';

interface ProjectCategory {
  id: number;
  name: string;
  slug: string;
}

interface Project {
  id: number;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  image?: string;
  gallery?: string;
  categoryId?: number;
  category?: ProjectCategory;
  client?: string;
  url?: string;
  isActive: boolean;
  metaTitle?: string;
  metaDesc?: string;
}

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [catForm, setCatForm] = useState({ name: '', slug: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const mainImageRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '', slug: '', description: '', content: '',
    image: '', categoryId: 0, client: '', url: '',
    isActive: true, metaTitle: '', metaDesc: '',
  });

  useEffect(() => {
    fetchProjects();
    fetchCategories();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/portfolio');
      setProjects(res.data);
    } catch {
      toast.error('Projeler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/portfolio/categories');
      setCategories(res.data);
    } catch {}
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

  const handleOpen = (project?: Project) => {
    if (project) {
      setEditing(project);
      setForm({
        title: project.title, slug: project.slug,
        description: project.description || '', content: project.content || '',
        image: project.image || '', categoryId: project.categoryId || 0,
        client: project.client || '', url: project.url || '',
        isActive: project.isActive, metaTitle: project.metaTitle || '',
        metaDesc: project.metaDesc || '',
      });
      setGalleryImages(project.gallery ? JSON.parse(project.gallery) : []);
    } else {
      setEditing(null);
      setForm({
        title: '', slug: '', description: '', content: '',
        image: '', categoryId: 0, client: '', url: '',
        isActive: true, metaTitle: '', metaDesc: '',
      });
      setGalleryImages([]);
    }
    setOpen(true);
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMain(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, image: getUrl(res.data.filepath) }));
      toast.success('Görsel yüklendi');
    } catch {
      toast.error('Yükleme başarısız');
    } finally {
      setUploadingMain(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploadingGallery(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        urls.push(getUrl(res.data.filepath));
      }
      setGalleryImages((prev) => [...prev, ...urls]);
      toast.success('Görseller yüklendi');
    } catch {
      toast.error('Yükleme başarısız');
    } finally {
      setUploadingGallery(false);
      if (galleryRef.current) galleryRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        categoryId: form.categoryId || undefined,
        gallery: JSON.stringify(galleryImages),
      };
      if (editing) {
        await api.put(`/portfolio/${editing.id}`, data);
        toast.success('Proje güncellendi');
      } else {
        await api.post('/portfolio', data);
        toast.success('Proje oluşturuldu');
      }
      setOpen(false);
      fetchProjects();
    } catch {
      toast.error('İşlem başarısız');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/portfolio/${deleteId}`);
      toast.success('Proje silindi');
      setDeleteId(null);
      fetchProjects();
    } catch {
      toast.error('Proje silinemedi');
    }
  };

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/portfolio/categories', catForm);
      toast.success('Kategori oluşturuldu');
      setCatOpen(false);
      setCatForm({ name: '', slug: '' });
      fetchCategories();
    } catch {
      toast.error('Kategori oluşturulamadı');
    }
  };

  const handleCatDelete = async (id: number) => {
    if (!confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) return;
    try {
      await api.delete(`/portfolio/categories/${id}`);
      toast.success('Kategori silindi');
      fetchCategories();
    } catch {
      toast.error('Kategori silinemedi');
    }
  };

  const filtered = projects.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portfolyo</h1>
          <p className="text-muted-foreground">Proje ve çalışmalarınızı yönetin</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setCatOpen(true)}>
            <FolderOpen className="h-4 w-4 mr-2" />Kategoriler
          </Button>
          <Button onClick={() => handleOpen()}>
            <Plus className="h-4 w-4 mr-2" />Yeni Proje
          </Button>
        </div>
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
                  <th className="text-left py-2 font-medium w-12"></th>
                  <th className="text-left py-2 font-medium">Proje Adı</th>
                  <th className="text-left py-2 font-medium">Kategori</th>
                  <th className="text-left py-2 font-medium">Müşteri</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="py-2 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">Proje bulunamadı</td></tr>
                ) : paginated.map((project) => (
                  <tr key={project.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-2">
                      {project.image ? (
                        <img src={getUrl(project.image)} alt={project.title} className="w-10 h-10 object-cover rounded" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded" />
                      )}
                    </td>
                    <td className="py-3 font-medium">{project.title}</td>
                    <td className="py-3 text-muted-foreground">{project.category?.name || '—'}</td>
                    <td className="py-3 text-muted-foreground">{project.client || '—'}</td>
                    <td className="py-3">
                      <Badge variant={project.isActive ? 'default' : 'secondary'}>
                        {project.isActive ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpen(project)}>
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(project.id)}>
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

      {/* Proje Ekle/Düzenle Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Proje Düzenle' : 'Yeni Proje'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="general">
              <TabsList className="grid grid-cols-4 w-full mb-6">
                <TabsTrigger value="general">Genel</TabsTrigger>
                <TabsTrigger value="content">İçerik</TabsTrigger>
                <TabsTrigger value="gallery">Galeri</TabsTrigger>
                <TabsTrigger value="seo">SEO</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Proje Adı</Label>
                    <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: slugify(e.target.value) }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Slug</Label>
                    <Input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Kategori</Label>
                    <Select
                      value={form.categoryId ? form.categoryId.toString() : 'none'}
                      onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v === 'none' ? 0 : parseInt(v) }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Kategori seç" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Kategori yok</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Müşteri</Label>
                    <Input value={form.client} onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Proje URL</Label>
                    <Input value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} placeholder="https://..." />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Kısa Açıklama</Label>
                    <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Ana Görsel</Label>
                  <div className="flex items-center gap-4">
                    {form.image && (
                      <div className="relative">
                        <img src={form.image} alt="Ana görsel" className="w-24 h-24 object-cover rounded-lg border" />
                        <button type="button" className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5" onClick={() => setForm((f) => ({ ...f, image: '' }))}>
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    <div>
                      <input ref={mainImageRef} type="file" accept="image/*" className="hidden" onChange={handleMainImageUpload} />
                      <Button type="button" variant="outline" onClick={() => mainImageRef.current?.click()} disabled={uploadingMain}>
                        <Upload className="h-4 w-4 mr-2" />{uploadingMain ? 'Yükleniyor...' : 'Görsel Yükle'}
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                  <Label htmlFor="isActive">Aktif</Label>
                </div>
              </TabsContent>

              <TabsContent value="content" className="space-y-4">
                <Label>İçerik</Label>
                <RichEditor content={form.content} onChange={(content) => setForm((f) => ({ ...f, content }))} />
              </TabsContent>

              <TabsContent value="gallery" className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Proje Galerisi</Label>
                  <div>
                    <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryUpload} />
                    <Button type="button" variant="outline" size="sm" onClick={() => galleryRef.current?.click()} disabled={uploadingGallery}>
                      <Upload className="h-4 w-4 mr-2" />{uploadingGallery ? 'Yükleniyor...' : 'Görsel Ekle'}
                    </Button>
                  </div>
                </div>
                {galleryImages.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
                    Henüz görsel yok
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    {galleryImages.map((img, index) => (
                      <div key={index} className="relative group">
                        <img src={img} alt={`Galeri ${index + 1}`} className="w-full h-32 object-cover rounded-lg" />
                        <button
                          type="button"
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => setGalleryImages((prev) => prev.filter((_, i) => i !== index))}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="seo" className="space-y-4">
                <div className="space-y-2">
                  <Label>Meta Başlık</Label>
                  <Input value={form.metaTitle} onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))} placeholder="Proje SEO başlığı" />
                </div>
                <div className="space-y-2">
                  <Label>Meta Açıklama</Label>
                  <textarea
                    className="w-full p-3 border rounded-lg text-sm bg-background min-h-[100px]"
                    value={form.metaDesc}
                    onChange={(e) => setForm((f) => ({ ...f, metaDesc: e.target.value }))}
                    placeholder="Proje SEO açıklaması"
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex gap-2 justify-end mt-6 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>İptal</Button>
              <Button type="submit">{editing ? 'Güncelle' : 'Oluştur'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Kategori Yönetimi Modal */}
      <Dialog open={catOpen} onOpenChange={setCatOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Portfolyo Kategorileri</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <form onSubmit={handleCatSubmit} className="flex gap-2">
              <Input
                placeholder="Kategori adı"
                value={catForm.name}
                onChange={(e) => setCatForm({ name: e.target.value, slug: slugify(e.target.value) })}
                required
              />
              <Button type="submit"><Plus className="h-4 w-4" /></Button>
            </form>
            <div className="divide-y">
              {categories.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">Kategori bulunamadı</div>
              ) : categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between py-3">
                  <span>{cat.name}</span>
                  <Button variant="ghost" size="icon" onClick={() => handleCatDelete(cat.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Projeyi Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu projeyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}