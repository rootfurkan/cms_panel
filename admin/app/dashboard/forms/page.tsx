'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface ContactForm {
  id: number;
  name: string;
  slug: string;
  shortcode?: string;
  fields: string;
  isActive: boolean;
  createdAt: string;
}

export default function FormsPage() {
  const [forms, setForms] = useState<ContactForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [newFormName, setNewFormName] = useState('');

  useEffect(() => { fetchForms(); }, []);

  const fetchForms = async () => {
    try {
      const res = await api.get('/forms');
      setForms(res.data);
    } catch {
      toast.error('Formlar yuklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const slugify = (text: string) =>
    text.toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/forms', {
        name: newFormName,
        slug: slugify(newFormName),
        fields: JSON.stringify([]),
      });
      toast.success('Form olusturuldu');
      setCreateOpen(false);
      setNewFormName('');
      fetchForms();
      window.location.href = `/dashboard/forms/${res.data.id}`;
    } catch {
      toast.error('Form olusturulamadi');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/forms/${deleteId}`);
      toast.success('Form silindi');
      setDeleteId(null);
      fetchForms();
    } catch {
      toast.error('Form silinemedi');
    }
  };

  const handleCopyShortcode = async (shortcode: string) => {
    try {
      await navigator.clipboard.writeText(shortcode);
      toast.success('Shortcode kopyalandi');
    } catch {
      toast.error('Shortcode kopyalanamadi');
    }
  };

  const filtered = forms.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Form Builder</h1>
          <p className="text-muted-foreground">Iletisim formlarini yonetin</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4 mr-2" />Yeni Form</Button>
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
              <span>kayit goster</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>Arama:</span>
              <Input className="h-7 w-48" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Yukleniyor...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Form Adi</th>
                  <th className="text-left py-2 font-medium">Slug</th>
                  <th className="text-left py-2 font-medium">Shortcode</th>
                  <th className="text-left py-2 font-medium">Alan Sayisi</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="text-left py-2 font-medium">Tarih</th>
                  <th className="py-2 font-medium text-right">Islem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">Form bulunamadi</td></tr>
                ) : paginated.map((form) => {
                  const shortcode = form.shortcode || `[form slug="${form.slug}"]`;
                  return (
                    <tr key={form.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="py-3 font-medium">{form.name}</td>
                      <td className="py-3 text-muted-foreground">{form.slug}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-muted px-2 py-1 rounded">{shortcode}</code>
                          <Button variant="ghost" size="icon" onClick={() => handleCopyShortcode(shortcode)}>
                            <Copy className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">{JSON.parse(form.fields || '[]').length} alan</td>
                      <td className="py-3">
                        <Badge variant={form.isActive ? 'default' : 'secondary'}>
                          {form.isActive ? 'Aktif' : 'Pasif'}
                        </Badge>
                      </td>
                      <td className="py-3 text-muted-foreground text-xs">{new Date(form.createdAt).toLocaleDateString('tr-TR')}</td>
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => window.location.href = `/dashboard/forms/${form.id}`}>
                            <Pencil className="h-4 w-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(form.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <div className="flex items-center justify-between text-sm text-muted-foreground pt-2">
            <span>{filtered.length} kayittan {filtered.length === 0 ? 0 : Math.min((page - 1) * perPage + 1, filtered.length)} - {Math.min(page * perPage, filtered.length)} gosteriliyor.</span>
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

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Yeni Form Olustur</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label>Form Adi</Label>
              <Input value={newFormName} onChange={(e) => setNewFormName(e.target.value)} placeholder="Iletisim Formu" required />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Iptal</Button>
              <Button type="submit">Olustur ve Duzenle</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Formu Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu formu silmek istediginizden emin misiniz? Bu islem geri alinamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Iptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

