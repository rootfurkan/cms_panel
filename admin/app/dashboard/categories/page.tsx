'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentId?: number | null;
  parent?: { name: string };
  _count: { posts: number };
}

const PER_PAGE = 10;

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', parentId: 'none' });
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(PER_PAGE);

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch {
      toast.error('Kategoriler yüklenemedi');
    }
  };

  const slugify = (text: string) =>
    text.toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');


  const handleEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      parentId: cat.parentId ? cat.parentId.toString() : 'none',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

const handleDelete = async () => {
  if (!deleteId) return;
  try {
    await api.delete(`/categories/${deleteId}`);
    toast.success('Kategori silindi');
    setDeleteId(null);
    fetchCategories();
  } catch {
    toast.error('Kategori silinemedi');
  }
};
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const data = {
      name: form.name,
      slug: form.slug,
      description: form.description,
      parentId: form.parentId !== 'none' ? parseInt(form.parentId) : null,
    };
    if (editing) {
      await api.put(`/categories/${editing.id}`, data);
      toast.success('Kategori güncellendi');
      setEditing(null);
    } else {
      await api.post('/categories', data);
      toast.success('Kategori oluşturuldu');
    }
    setForm({ name: '', slug: '', description: '', parentId: 'none' });
    fetchCategories();
  } catch {
    toast.error('İşlem başarısız');
  }
};

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: '', slug: '', description: '', parentId: 'none' });
  };

  const topLevelCategories = categories.filter((c) => !c.parentId);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const renderCategoryName = (cat: Category) => {
    if (cat.parentId) {
      return <span><span className="text-muted-foreground mr-1">—</span>{cat.name}</span>;
    }
    return <span className="font-semibold">{cat.name}</span>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Kategoriler</h1>
        <p className="text-muted-foreground">Blog kategorilerini yönetin</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Sol: Form */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>{editing ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Ad</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
                    placeholder="Kategori adı"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Slug</Label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="kategori-slug"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Üst Kategori</Label>
                  <Select
                    value={form.parentId}
                    onValueChange={(v) => setForm((f) => ({ ...f, parentId: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Üst kategori yok" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Üst kategori yok</SelectItem>
                      {topLevelCategories
                        .filter((c) => c.id !== editing?.id)
                        .map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>
                            {cat.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Alt kategori oluşturmak için üst kategori seçin</p>
                </div>
                <div className="space-y-2">
                  <Label>Açıklama</Label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Kısa açıklama"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    {editing ? 'Güncelle' : 'Ekle'}
                  </Button>
                  {editing && (
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      İptal
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sağ: Liste */}
        <div className="col-span-2 space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-4">
              {/* Üst bar */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span>Sayfada</span>
                  <Select value={perPage.toString()} onValueChange={(v) => { setPerPage(parseInt(v)); setPage(1); }}>
                    <SelectTrigger className="w-16 h-7">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <span>kayıt göster</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span>Arama:</span>
                  <Input
                    className="h-7 w-40"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  />
                </div>
              </div>

              {/* Tablo */}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium">Ad</th>
                    <th className="text-left py-2 font-medium">Açıklama</th>
                    <th className="text-left py-2 font-medium">Slug</th>
                    <th className="text-left py-2 font-medium">Yazı</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-muted-foreground">Kategori bulunamadı</td>
                    </tr>
                  ) : (
                    paginated.map((cat) => (
                      <tr key={cat.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="py-3">{renderCategoryName(cat)}</td>
                        <td className="py-3 text-muted-foreground">{cat.description || '—'}</td>
                        <td className="py-3 text-muted-foreground">{cat.slug}</td>
                        <td className="py-3 text-muted-foreground">{cat._count.posts}</td>
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(cat)}>Düzenle</Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteId(cat.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Sayfalandırma */}
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {filtered.length} kayıttan {Math.min((page - 1) * perPage + 1, filtered.length)} - {Math.min(page * perPage, filtered.length)} gösteriliyor.
                </span>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Button
                      key={p}
                      variant={p === page ? 'default' : 'outline'}
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </Button>
                  ))}
                  <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === totalPages || totalPages === 0} onClick={() => setPage((p) => p + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
    <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Kategoriyi Sil</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">Bu kategoriyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
        <div className="flex gap-2 justify-end mt-4">
        <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
        <Button variant="destructive" onClick={handleDelete}>Sil</Button>
        </div>
    </DialogContent>
    </Dialog>
    </div>
  );
}