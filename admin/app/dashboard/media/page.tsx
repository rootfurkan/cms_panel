'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, Grid, List, Search, X, FileText, Film, Music, File } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Media {
  id: number;
  filename: string;
  filepath: string;
  mimetype: string;
  size: number;
  alt?: string;
  title?: string;
  description?: string;
  createdAt: string;
}

const getFileIcon = (mimetype: string) => {
  if (mimetype.startsWith('image/')) return null;
  if (mimetype.startsWith('video/')) return Film;
  if (mimetype.startsWith('audio/')) return Music;
  if (mimetype === 'application/pdf') return FileText;
  return File;
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getTypeLabel = (mimetype: string) => {
  if (mimetype.startsWith('image/')) return 'Görsel';
  if (mimetype.startsWith('video/')) return 'Video';
  if (mimetype.startsWith('audio/')) return 'Ses';
  if (mimetype === 'application/pdf') return 'PDF';
  return 'Dosya';
};

export default function MediaPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState<Media | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editForm, setEditForm] = useState({ alt: '', title: '', description: '' });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(24);
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchMedia(); }, []);

  const fetchMedia = async () => {
    try {
      const res = await api.get('/media');
      setMedia(res.data);
    } catch {
      toast.error('Medya yüklenemedi');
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
        await api.post('/media/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        successCount++;
      } catch {
        toast.error(`${file.name} yüklenemedi`);
      }
    }
    if (successCount > 0) toast.success(`${successCount} dosya yüklendi`);
    setUploading(false);
    fetchMedia();
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleUpload(e.dataTransfer.files);
  };

  const handleSelect = (item: Media) => {
    setSelected(item);
    setEditForm({
      alt: item.alt || '',
      title: item.title || '',
      description: item.description || '',
    });
  };

  const handleUpdate = async () => {
    if (!selected) return;
    try {
      await api.put(`/media/${selected.id}`, editForm);
      toast.success('Güncellendi');
      fetchMedia();
      setSelected((prev) => prev ? { ...prev, ...editForm } : null);
    } catch {
      toast.error('Güncellenemedi');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/media/${deleteId}`);
      toast.success('Medya silindi');
      setDeleteId(null);
      if (selected?.id === deleteId) setSelected(null);
      fetchMedia();
    } catch {
      toast.error('Medya silinemedi');
    }
  };

  const filtered = media.filter((m) => {
    const matchSearch = m.filename.toLowerCase().includes(search.toLowerCase()) ||
      (m.title || '').toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' ||
      (typeFilter === 'image' && m.mimetype.startsWith('image/')) ||
      (typeFilter === 'video' && m.mimetype.startsWith('video/')) ||
      (typeFilter === 'audio' && m.mimetype.startsWith('audio/')) ||
      (typeFilter === 'pdf' && m.mimetype === 'application/pdf') ||
      (typeFilter === 'other' && !m.mimetype.startsWith('image/') && !m.mimetype.startsWith('video/') && !m.mimetype.startsWith('audio/') && m.mimetype !== 'application/pdf');
    return matchSearch && matchType;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Medya Kütüphanesi</h1>
          <p className="text-muted-foreground">{media.length} dosya</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload className="h-4 w-4 mr-2" />
            {uploading ? 'Yükleniyor...' : 'Dosya Yükle'}
          </Button>
        </div>
      </div>

      {/* Drag & Drop */}
      <div
        ref={dropRef}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed rounded-lg p-6 text-center text-muted-foreground hover:border-primary transition-colors cursor-pointer"
        onClick={() => fileRef.current?.click()}
      >
        <Upload className="h-8 w-8 mx-auto mb-2" />
        <p className="text-sm">Dosyaları buraya sürükleyip bırakın veya tıklayın</p>
        <p className="text-xs mt-1">Görsel, Video, PDF, Ses, Word, Excel — Maks 50MB</p>
      </div>

      {/* Filtreler */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
            <SelectTrigger className="w-36 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tümü</SelectItem>
              <SelectItem value="image">Görseller</SelectItem>
              <SelectItem value="video">Videolar</SelectItem>
              <SelectItem value="audio">Ses Dosyaları</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="other">Diğer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={perPage.toString()} onValueChange={(v) => { setPerPage(parseInt(v)); setPage(1); }}>
            <SelectTrigger className="w-20 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="24">24</SelectItem>
              <SelectItem value="48">48</SelectItem>
              <SelectItem value="96">96</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-8 pl-8 w-48" placeholder="Dosya ara..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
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
        <div className="text-center py-16 text-muted-foreground">Dosya bulunamadı</div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {paginated.map((item) => {
            const Icon = getFileIcon(item.mimetype);
            return (
              <div
                key={item.id}
                className="group relative border rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all bg-gray-50 dark:bg-gray-800"
                onClick={() => handleSelect(item)}
              >
                <div className="aspect-square flex items-center justify-center">
                  {!Icon ? (
                    <img src={getUrl(item.filepath)} alt={item.alt || item.filename} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-4">
                      <Icon className="h-10 w-10 text-muted-foreground" />
                      <Badge variant="secondary" className="text-xs">{getTypeLabel(item.mimetype)}</Badge>
                    </div>
                  )}
                </div>
                <div className="p-2 border-t bg-white dark:bg-gray-900">
                  <p className="text-xs truncate text-muted-foreground">{item.title || item.filename}</p>
                  <p className="text-xs text-muted-foreground">{formatSize(item.size)}</p>
                </div>
                <button
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  onClick={(e) => { e.stopPropagation(); setDeleteId(item.id); }}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium w-12"></th>
                  <th className="text-left py-2 font-medium">Dosya Adı</th>
                  <th className="text-left py-2 font-medium">Tür</th>
                  <th className="text-left py-2 font-medium">Boyut</th>
                  <th className="text-left py-2 font-medium">Tarih</th>
                  <th className="py-2 text-right font-medium">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((item) => {
                  const Icon = getFileIcon(item.mimetype);
                  return (
                    <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer" onClick={() => handleSelect(item)}>
                      <td className="py-2">
                        {!Icon ? (
                          <img src={getUrl(item.filepath)} alt={item.alt || item.filename} className="w-10 h-10 object-cover rounded" />
                        ) : (
                          <div className="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded">
                            <Icon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </td>
                      <td className="py-2">
                        <p className="font-medium">{item.title || item.filename}</p>
                        <p className="text-xs text-muted-foreground">{item.filename}</p>
                      </td>
                      <td className="py-2"><Badge variant="secondary">{getTypeLabel(item.mimetype)}</Badge></td>
                      <td className="py-2 text-muted-foreground">{formatSize(item.size)}</td>
                      <td className="py-2 text-muted-foreground text-xs">{new Date(item.createdAt).toLocaleDateString('tr-TR')}</td>
                      <td className="py-2">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDeleteId(item.id); }}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Sayfalandırma */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{filtered.length} dosyadan {Math.min((page - 1) * perPage + 1, filtered.length)} - {Math.min(page * perPage, filtered.length)} gösteriliyor.</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>‹</Button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="icon" className="h-7 w-7" onClick={() => setPage(p)}>{p}</Button>
            ))}
            <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>›</Button>
          </div>
        </div>
      )}

      {/* Detay/Düzenleme Modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Medya Detayı</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="grid grid-cols-2 gap-6">
              {/* Sol: Önizleme */}
              <div className="space-y-3">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex items-center justify-center min-h-[300px]">
                  {selected.mimetype.startsWith('image/') ? (
                    <img src={getUrl(selected.filepath)} alt={selected.alt || selected.filename} className="max-w-full max-h-[400px] object-contain" />
                  ) : selected.mimetype.startsWith('video/') ? (
                    <video src={getUrl(selected.filepath)} controls className="max-w-full max-h-[400px]" />
                  ) : selected.mimetype.startsWith('audio/') ? (
                    <div className="p-8 text-center space-y-4">
                      <Music className="h-16 w-16 mx-auto text-muted-foreground" />
                      <audio src={getUrl(selected.filepath)} controls />
                    </div>
                  ) : selected.mimetype === 'application/pdf' ? (
                    <div className="p-8 text-center space-y-4">
                      <FileText className="h-16 w-16 mx-auto text-muted-foreground" />
                      <a href={getUrl(selected.filepath)} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline">PDF'i Görüntüle</Button>
                      </a>
                    </div>
                  ) : (
                    <div className="p-8 text-center space-y-4">
                      <File className="h-16 w-16 mx-auto text-muted-foreground" />
                      <a href={getUrl(selected.filepath)} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline">Dosyayı İndir</Button>
                      </a>
                    </div>
                  )}
                </div>
                <div className="text-sm space-y-1 text-muted-foreground">
                  <p><span className="font-medium text-foreground">Dosya:</span> {selected.filename}</p>
                  <p><span className="font-medium text-foreground">Tür:</span> {selected.mimetype}</p>
                  <p><span className="font-medium text-foreground">Boyut:</span> {formatSize(selected.size)}</p>
                  <p><span className="font-medium text-foreground">Tarih:</span> {new Date(selected.createdAt).toLocaleDateString('tr-TR')}</p>
                  <div className="flex items-center gap-2 pt-2">
                    <span className="font-medium text-foreground">URL:</span>
                    <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded flex-1 truncate">{getUrl(selected.filepath)}</code>
                    <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(getUrl(selected.filepath)); toast.success('Kopyalandı'); }}>
                      Kopyala
                    </Button>
                  </div>
                </div>
              </div>

              {/* Sağ: Düzenleme */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Başlık</Label>
                  <Input value={editForm.title} onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))} placeholder="Dosya başlığı" />
                </div>
                {selected.mimetype.startsWith('image/') && (
                  <div className="space-y-2">
                    <Label>Alt Etiketi</Label>
                    <Input value={editForm.alt} onChange={(e) => setEditForm((f) => ({ ...f, alt: e.target.value }))} placeholder="Görsel açıklaması (SEO)" />
                    <p className="text-xs text-muted-foreground">Görsel yüklenemediğinde veya ekran okuyucularda kullanılır.</p>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Açıklama</Label>
                  <textarea
                    className="w-full p-3 border rounded-lg text-sm bg-background min-h-[100px]"
                    value={editForm.description}
                    onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Dosya açıklaması"
                  />
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={handleUpdate}>Kaydet</Button>
                  <Button variant="destructive" onClick={() => { setDeleteId(selected.id); setSelected(null); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Medyayı Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu dosyayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}