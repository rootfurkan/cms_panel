'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Mail, MailOpen, ChevronLeft, ChevronRight, Eye, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Message {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  body: string;
  status: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  NEW: { label: 'Yeni', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  READ: { label: 'Okundu', className: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
  PENDING: { label: 'Beklemede', className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' },
  ARCHIVED: { label: 'Arşiv', className: 'bg-gray-100 text-gray-700 dark:bg-gray-900/40 dark:text-gray-300' },
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [selected, setSelected] = useState<Message | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyForm, setReplyForm] = useState({ subject: '', body: '' });
  const [replying, setReplying] = useState(false);

  useEffect(() => { fetchMessages(); }, []);

  const fetchMessages = async () => {
    try {
      const res = await api.get('/messages');
      setMessages(res.data);
    } catch {
      toast.error('Mesajlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (msg: Message) => {
    setSelected(msg);
    if (msg.status === 'NEW') {
      try {
        await api.put(`/messages/${msg.id}/status`, { status: 'READ' });
        setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, status: 'READ' } : m));
        setSelected({ ...msg, status: 'READ' });
      } catch {}
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await api.put(`/messages/${id}/status`, { status });
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, status } : m));
      if (selected?.id === id) setSelected((prev) => prev ? { ...prev, status } : null);
      toast.success('Durum güncellendi');
    } catch {
      toast.error('Güncellenemedi');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/messages/${deleteId}`);
      toast.success('Mesaj silindi');
      setDeleteId(null);
      if (selected?.id === deleteId) setSelected(null);
      fetchMessages();
    } catch {
      toast.error('Mesaj silinemedi');
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setReplying(true);
    try {
      await api.post('/mail/reply', {
        messageId: selected.id,
        subject: replyForm.subject,
        body: replyForm.body,
      });
      toast.success('Yanıt gönderildi');
      setReplyOpen(false);
      setReplyForm({ subject: '', body: '' });
      fetchMessages();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gönderilemedi');
    } finally {
      setReplying(false);
    }
  };

  const filtered = messages.filter((m) => {
    const matchSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.subject || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const newCount = messages.filter((m) => m.status === 'NEW').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            Mesajlar
            {newCount > 0 && (
              <span className="text-sm font-normal bg-blue-500 text-white rounded-full px-2 py-0.5">{newCount} yeni</span>
            )}
          </h1>
          <p className="text-muted-foreground">Gelen form mesajlarını yönetin</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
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
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="h-7 w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tümü</SelectItem>
                  <SelectItem value="NEW">Yeni</SelectItem>
                  <SelectItem value="READ">Okundu</SelectItem>
                  <SelectItem value="PENDING">Beklemede</SelectItem>
                  <SelectItem value="ARCHIVED">Arşiv</SelectItem>
                </SelectContent>
              </Select>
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
                  <th className="text-left py-2 font-medium w-6"></th>
                  <th className="text-left py-2 font-medium">Gönderen</th>
                  <th className="text-left py-2 font-medium">Konu</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="text-left py-2 font-medium">Tarih</th>
                  <th className="py-2 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">Mesaj bulunamadı</td></tr>
                ) : paginated.map((msg) => (
                  <tr
                    key={msg.id}
                    className={`border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer ${msg.status === 'NEW' ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                    onClick={() => handleView(msg)}
                  >
                    <td className="py-3">
                      {msg.status === 'NEW'
                        ? <Mail className="h-4 w-4 text-blue-500" />
                        : <MailOpen className="h-4 w-4 text-muted-foreground" />}
                    </td>
                    <td className="py-3">
                      <div className={msg.status === 'NEW' ? 'font-semibold' : 'font-medium'}>{msg.name}</div>
                      <div className="text-xs text-muted-foreground">{msg.email}</div>
                    </td>
                    <td className="py-3">
                      <div className={msg.status === 'NEW' ? 'font-semibold' : ''}>{msg.subject || '—'}</div>
                      <div className="text-xs text-muted-foreground truncate max-w-[200px]">{msg.body}</div>
                    </td>
                    <td className="py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusConfig[msg.status]?.className}`}>
                        {statusConfig[msg.status]?.label}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground text-xs">
                      {new Date(msg.createdAt).toLocaleDateString('tr-TR')}
                      <div>{new Date(msg.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" title="Görüntüle" onClick={() => handleView(msg)}>
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Sil" onClick={() => setDeleteId(msg.id)}>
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

      {/* Mesaj Detay Modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Mesaj Detayı</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                <div>
                  <span className="text-muted-foreground">Gönderen:</span>
                  <p className="font-medium">{selected.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <p className="font-medium">
                    <a href={`mailto:${selected.email}`} className="text-primary hover:underline">{selected.email}</a>
                  </p>
                </div>
                {selected.phone && (
                  <div>
                    <span className="text-muted-foreground">Telefon:</span>
                    <p className="font-medium">{selected.phone}</p>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Tarih:</span>
                  <p className="font-medium">{new Date(selected.createdAt).toLocaleString('tr-TR')}</p>
                </div>
                {selected.subject && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Konu:</span>
                    <p className="font-medium">{selected.subject}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Mesaj:</p>
                <div className="p-4 border rounded-lg bg-white dark:bg-gray-900 text-sm whitespace-pre-wrap">{selected.body}</div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Durum:</span>
                  <Select value={selected.status} onValueChange={(v) => handleStatusChange(selected.id, v)}>
                    <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW">Yeni</SelectItem>
                      <SelectItem value="READ">Okundu</SelectItem>
                      <SelectItem value="PENDING">Beklemede</SelectItem>
                      <SelectItem value="ARCHIVED">Arşiv</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => {
                    setReplyForm({ subject: `Re: ${selected.subject || ''}`, body: '' });
                    setReplyOpen(true);
                  }}>
                    <Mail className="h-4 w-4 mr-2" />Yanıtla
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => { setDeleteId(selected.id); setSelected(null); }}>
                    <Trash2 className="h-4 w-4 mr-2" />Sil
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Yanıt Modal */}
      <Dialog open={replyOpen} onOpenChange={setReplyOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Yanıt Gönder</DialogTitle></DialogHeader>
          {selected && (
            <form onSubmit={handleReply} className="space-y-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                <p><span className="text-muted-foreground">Alıcı:</span> <span className="font-medium">{selected.name} &lt;{selected.email}&gt;</span></p>
              </div>
              <div className="space-y-2">
                <Label>Konu</Label>
                <Input value={replyForm.subject} onChange={(e) => setReplyForm((f) => ({ ...f, subject: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label>Mesaj</Label>
                <textarea
                  className="w-full p-3 border rounded-lg text-sm min-h-[150px] bg-background resize-none"
                  value={replyForm.body}
                  onChange={(e) => setReplyForm((f) => ({ ...f, body: e.target.value }))}
                  placeholder="Yanıtınızı yazın..."
                  required
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setReplyOpen(false)}>İptal</Button>
                <Button type="submit" disabled={replying}>
                  {replying
                    ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Gönderiliyor...</>
                    : <><Mail className="h-4 w-4 mr-2" />Gönder</>}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Mesajı Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu mesajı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}