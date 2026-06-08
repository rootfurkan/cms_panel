'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Post {
  id: number;
  title: string;
  slug: string;
  status: string;
  readingTime: number;
  featuredImage?: string;
  author: { name: string };
  categories: { category: { name: string } }[];
  createdAt: string;
  publishedAt?: string;
  scheduledAt?: string;
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PUBLISHED: { label: 'Yayında', variant: 'default' },
  DRAFT: { label: 'Taslak', variant: 'secondary' },
  ARCHIVED: { label: 'Arşiv', variant: 'destructive' },
  SCHEDULED: { label: 'Planlandı', variant: 'outline' },
};

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => { fetchPosts(); }, []);

  const fetchPosts = async () => {
    try {
      const res = await api.get('/posts');
      setPosts(res.data);
    } catch {
      toast.error('Yazılar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

const handleDelete = async () => {
  if (!deleteId) return;
  try {
    await api.delete(`/posts/${deleteId}`);
    toast.success('Yazı silindi');
    setDeleteId(null);
    fetchPosts();
  } catch {
    toast.error('Yazı silinemedi');
  }
};

  const filtered = posts.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const getSiteUrl = (slug: string) =>
    `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '').replace('3001', '3002')}/blog/${slug}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Yazılar</h1>
          <p className="text-muted-foreground">Tüm blog yazılarını yönetin</p>
        </div>
        <Link href="/dashboard/posts/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Yazı
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          {/* Filtreler */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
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
                  </SelectContent>
                </Select>
                <span>kayıt göster</span>
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="h-7 w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tümü</SelectItem>
                  <SelectItem value="PUBLISHED">Yayında</SelectItem>
                  <SelectItem value="DRAFT">Taslak</SelectItem>
                  <SelectItem value="SCHEDULED">Planlandı</SelectItem>
                  <SelectItem value="ARCHIVED">Arşiv</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span>Arama:</span>
              <Input
                className="h-7 w-48"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>

          {/* Tablo */}
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium w-12"></th>
                  <th className="text-left py-2 font-medium">Başlık</th>
                  <th className="text-left py-2 font-medium">Kategori</th>
                  <th className="text-left py-2 font-medium">Yazar</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="text-left py-2 font-medium">Tarih</th>
                  <th className="py-2 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-muted-foreground">Yazı bulunamadı</td>
                  </tr>
                ) : (
                  paginated.map((post) => (
                    <tr key={post.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="py-2">
                        {post.featuredImage ? (
                          <img src={post.featuredImage} alt={post.title} className="w-10 h-10 object-cover rounded" />
                        ) : (
                          <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-xs text-muted-foreground">
                            —
                          </div>
                        )}
                      </td>
                      <td className="py-2">
                        <div className="font-medium">{post.title}</div>
                        <div className="text-xs text-muted-foreground">{post.readingTime} dk okuma</div>
                      </td>
                      <td className="py-2 text-muted-foreground">
                        {post.categories.length > 0
                          ? post.categories.map((c) => c.category.name).join(' -> ')
                          : '—'}
                      </td>
                      <td className="py-2 text-muted-foreground">{post.author?.name}</td>
                      <td className="py-2">
                        <Badge variant={statusConfig[post.status]?.variant}>
                          {statusConfig[post.status]?.label}
                        </Badge>
                        {post.scheduledAt && (
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {new Date(post.scheduledAt).toLocaleDateString('tr-TR')}
                          </div>
                        )}
                      </td>
                      <td className="py-2 text-muted-foreground text-xs">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString('tr-TR')
                          : new Date(post.createdAt).toLocaleDateString('tr-TR')}
                      </td>
                      <td className="py-2">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={getSiteUrl(post.slug)} target="_blank">
                            <Button variant="ghost" size="icon" title="Görüntüle">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/posts/${post.id}`}>
                            <Button variant="ghost" size="icon" title="Düzenle">
                              <Pencil className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </Link>
                        <Button variant="ghost" size="icon" title="Sil" onClick={() => setDeleteId(post.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {/* Sayfalandırma */}
          <div className="flex items-center justify-between text-sm text-muted-foreground pt-2">
            <span>
              {filtered.length} kayıttan {filtered.length === 0 ? 0 : Math.min((page - 1) * perPage + 1, filtered.length)} - {Math.min(page * perPage, filtered.length)} gösteriliyor.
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
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Yazıyı Sil</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">Bu yazıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
            <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
            </div>
        </DialogContent>
        </Dialog>
    </div>
  );
}