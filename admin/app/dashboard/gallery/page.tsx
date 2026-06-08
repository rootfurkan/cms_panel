'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Pencil, Trash2, Grid, List, Search, X, Eye, ChevronLeft, ChevronRight, FolderOpen } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface GalleryItem {
  id: number;
  title?: string;
  filepath: string;
  alt?: string;
  category?: string;
  isActive: boolean;
  order?: number;
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [preview, setPreview] = useState<GalleryItem | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({ title: '', alt: '', category: '', isActive: true });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(24);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const res = await api.get('/gallery');
      setItems(res.data);
    } catch {
      toast.error('Galeri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const getUrl = (filepath: string) => {
    if (filepath.startsWith('http')) return filepath;
    return `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${filepath}`;
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    let successCount = 0;
    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const mediaRes = await api.post('/media/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await api.post('/gallery', {
          filepath: mediaRes.data.filepath,
          title: file.name.replace(/\.[^.]+$/, ''),
        });
        successCount++;
      } catch {
        toast.error(`${file.name} yüklenemedi`);
      }
    }
    if (successCount > 0) toast.success(`${successCount} görsel yüklendi`);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
    fetchItems();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  };

  const handleEdit = (item: GalleryItem) => {
    setEditing(item);
    setForm({ title: item.title || '', alt: item.alt || '', category: item.category || '', isActive: item.isActive });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await api.put(`/gallery/${editing.id}`, form);
      toast.success('Güncellendi');
      setEditing(null);
      fetchItems();
    } catch {
      toast.error('Güncelleme başarısız');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/gallery/${deleteId}`);
      toast.success('Görsel silindi');
      setDeleteId(null);
      if (preview?.id === deleteId) setPreview(null);
      fetchItems();
    } catch {
      toast.error('Görsel silinemedi');
    }
  };

  const categories = ['all', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean) as string[]))];

  const filtered = items.filter((item) => {
    const matchSearch = (item.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.alt || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Galeri</h1>
          <p className="text-muted-foreground">{items.length} görsel</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files)} />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload className="h-4 w-4 mr-2" />
            {uploading ? 'Yükleniyor...' : 'Görsel Yükle'}
          </Button>
        </div>
      </div>

      {/* Drag & Drop */}
      <div
        ref={dropRef}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${dragOver ? 'border-primary bg-primary/5' : 'hover:border-primary text-muted-foreground'}`}
      >
        <Upload className="h-8 w-8 mx-auto mb-2" />
        <p className="text-sm">Görselleri buraya sürükleyip bırakın veya tıklayın</p>
        <p className="text-xs mt-1">JPG, PNG, WEBP, GIF — Maks 50MB</p>
      </div>

      {/* Filtreler */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={categoryFilter === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => { setCategoryFilter(cat); setPage(1); }}
            >
              {cat === 'all' ? 'Tümü' : cat}
              <span className="ml-1 text-xs opacity-70">
                ({cat === 'all' ? items.length : items.filter((i) => i.category === cat).length})
              </span>
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Select value={perPage.toString()} onValueChange={(v) => { setPerPage(parseInt(v)); setPage(1); }}>
            <SelectTrigger className="w-20 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="12">12</SelectItem>
              <SelectItem value="24">24</SelectItem>
              <SelectItem value="48">48</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative">
            <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-8 pl-8 w-48" placeholder="Görsel ara..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="flex border rounded-md">
            <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8 rounded-r-none" onClick={() => setViewMode('grid')}>
              <Grid className="h-4 w-4" />
            </Button>
            <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8 rounded-l-none" onClick={() => setViewMode('list')}>
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Yükleniyor...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">Görsel bulunamadı</div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {paginated.map((item) => (
            <Card key={item.id} className="overflow-hidden group relative">
              <CardContent className="p-0">
                <div className="relative">
                  <img
                    src={getUrl(item.filepath)}
                    alt={item.alt || item.title || ''}
                    className="w-full h-36 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/20 h-8 w-8" onClick={() => setPreview(item)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/20 h-8 w-8" onClick={() => handleEdit(item)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/20 h-8 w-8" onClick={() => setDeleteId(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium truncate">{item.title || '—'}</p>
                  {item.category && <p className="text-xs text-muted-foreground truncate">{item.category}</p>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium w-14"></th>
                  <th className="text-left py-2 font-medium">Başlık</th>
                  <th className="text-left py-2 font-medium">Kategori</th>
                  <th className="text-left py-2 font-medium">Alt Metin</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="py-2 text-right font-medium">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((item) => (
                  <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-2">
                      <img
                        src={getUrl(item.filepath)}
                        alt={item.alt || ''}
                        className="w-12 h-12 object-cover rounded cursor-pointer"
                        onClick={() => setPreview(item)}
                      />
                    </td>
                    <td className="py-2 font-medium">{item.title || '—'}</td>
                    <td className="py-2 text-muted-foreground">{item.category || '—'}</td>
                    <td className="py-2 text-muted-foreground">{item.alt || '—'}</td>
                    <td className="py-2">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {item.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="py-2">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setPreview(item)}>
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Sayfalandırma */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{filtered.length} görselden {Math.min((page - 1) * perPage + 1, filtered.length)} - {Math.min(page * perPage, filtered.length)} gösteriliyor.</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="icon" className="h-7 w-7" onClick={() => setPage(p)}>{p}</Button>
            ))}
            <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      {/* Önizleme Modal */}
      <Dialog open={!!preview} onOpenChange={() => setPreview(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>{preview?.title || 'Görsel Önizleme'}</DialogTitle></DialogHeader>
          {preview && (
            <div className="space-y-4">
              <img src={getUrl(preview.filepath)} alt={preview.alt || ''} className="w-full max-h-[500px] object-contain rounded-lg" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                {preview.title && <div><span className="text-muted-foreground">Başlık:</span> <span className="font-medium">{preview.title}</span></div>}
                {preview.category && <div><span className="text-muted-foreground">Kategori:</span> <span className="font-medium">{preview.category}</span></div>}
                {preview.alt && <div className="col-span-2"><span className="text-muted-foreground">Alt Metin:</span> <span className="font-medium">{preview.alt}</span></div>}
              </div>
              <div className="flex gap-2 justify-end border-t pt-3">
                <Button variant="outline" onClick={() => { setEditing(preview); setPreview(null); handleEdit(preview); }}>
                  <Pencil className="h-4 w-4 mr-2" />Düzenle
                </Button>
                <Button variant="destructive" onClick={() => { setDeleteId(preview.id); setPreview(null); }}>
                  <Trash2 className="h-4 w-4 mr-2" />Sil
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Düzenleme Modal */}
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Görsel Düzenle</DialogTitle></DialogHeader>
          {editing && (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="flex justify-center">
                <img src={getUrl(editing.filepath)} alt={editing.alt || ''} className="h-32 object-contain rounded-lg border" />
              </div>
              <div className="space-y-2">
                <Label>Başlık</Label>
                <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Alt Metin (SEO)</Label>
                <Input value={form.alt} onChange={(e) => setForm((f) => ({ ...f, alt: e.target.value }))} placeholder="Görsel açıklaması" />
              </div>
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="örn: Doğa, Mimari" />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                />
                <Label htmlFor="isActive">Aktif</Label>
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>İptal</Button>
                <Button type="submit">Güncelle</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Görseli Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu görseli silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}