'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface ProjectCategory {
  id: number;
  name: string;
  slug: string;
  _count?: { projects: number };
}

export default function PortfolioCategoriesPage() {
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [editing, setEditing] = useState<ProjectCategory | null>(null);
  const [form, setForm] = useState({ name: '', slug: '' });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/portfolio/categories');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/portfolio/categories/${editing.id}`, form);
        toast.success('Kategori güncellendi');
        setEditing(null);
      } else {
        await api.post('/portfolio/categories', form);
        toast.success('Kategori oluşturuldu');
      }
      setForm({ name: '', slug: '' });
      fetchCategories();
    } catch {
      toast.error('İşlem başarısız');
    }
  };

  const handleEdit = (cat: ProjectCategory) => {
    setEditing(cat);
    setForm({ name: cat.name, slug: cat.slug });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) return;
    try {
      await api.delete(`/portfolio/categories/${id}`);
      toast.success('Kategori silindi');
      fetchCategories();
    } catch {
      toast.error('Kategori silinemedi');
    }
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: '', slug: '' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Portfolyo Kategorileri</h1>
        <p className="text-muted-foreground">Portfolyo kategorilerini yönetin</p>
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
                    onChange={(e) => setForm({ name: e.target.value, slug: slugify(e.target.value) })}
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
                  <p className="text-xs text-muted-foreground">URL'de kullanılacak tanımlayıcı</p>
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
        <div className="col-span-2">
          <Card>
            <CardContent className="pt-6">
              {categories.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">Kategori bulunamadı</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Ad</th>
                      <th className="text-left py-2 font-medium">Slug</th>
                      <th className="text-left py-2 font-medium">Proje</th>
                      <th className="py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="py-3 font-medium">{cat.name}</td>
                        <td className="py-3 text-muted-foreground">{cat.slug}</td>
                        <td className="py-3 text-muted-foreground">{cat._count?.projects ?? 0}</td>
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(cat)}>
                              Düzenle
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(cat.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}