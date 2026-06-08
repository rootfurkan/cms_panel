'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2, Send, Loader2, Mail, Users, FileText, Clock, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface MailTemplate {
  id: number;
  name: string;
  subject: string;
  body: string;
  createdAt: string;
}

interface MailLog {
  id: number;
  subject: string;
  recipients: string;
  sentCount: number;
  failedCount: number;
  createdAt: string;
}

export default function MailPage() {
  const [templates, setTemplates] = useState<MailTemplate[]>([]);
  const [logs, setLogs] = useState<MailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Toplu mail
  const [bulkSubject, setBulkSubject] = useState('');
  const [bulkBody, setBulkBody] = useState('');
  const [bulkRecipients, setBulkRecipients] = useState('');

  // Template modal
  const [templateOpen, setTemplateOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MailTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState({ name: '', subject: '', body: '' });
  const [deleteTemplateId, setDeleteTemplateId] = useState<number | null>(null);

  // Log pagination
  const [logPage, setLogPage] = useState(1);
  const logsPerPage = 10;

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [tmpl, lg] = await Promise.allSettled([
        api.get('/mail/templates'),
        api.get('/mail/logs'),
      ]);
      if (tmpl.status === 'fulfilled') setTemplates(tmpl.value.data);
      if (lg.status === 'fulfilled') setLogs(lg.value.data);
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleSendBulk = async () => {
    if (!bulkSubject || !bulkBody || !bulkRecipients) {
      toast.error('Konu, içerik ve alıcı adresleri zorunludur');
      return;
    }
    const recipients = bulkRecipients
      .split(/[\n,;]/)
      .map((e) => e.trim())
      .filter((e) => e.includes('@'));

    if (recipients.length === 0) {
      toast.error('Geçerli email adresi bulunamadı');
      return;
    }

    setSending(true);
    try {
      const res = await api.post('/mail/bulk', { subject: bulkSubject, body: bulkBody, recipients });
      toast.success(`${res.data.sent} mail gönderildi${res.data.failed > 0 ? `, ${res.data.failed} başarısız` : ''}`);
      setBulkSubject('');
      setBulkBody('');
      setBulkRecipients('');
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gönderme başarısız');
    } finally {
      setSending(false);
    }
  };

  const handleOpenTemplate = (template?: MailTemplate) => {
    if (template) {
      setEditingTemplate(template);
      setTemplateForm({ name: template.name, subject: template.subject, body: template.body });
    } else {
      setEditingTemplate(null);
      setTemplateForm({ name: '', subject: '', body: '' });
    }
    setTemplateOpen(true);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await api.put(`/mail/templates/${editingTemplate.id}`, templateForm);
        toast.success('Şablon güncellendi');
      } else {
        await api.post('/mail/templates', templateForm);
        toast.success('Şablon oluşturuldu');
      }
      setTemplateOpen(false);
      fetchAll();
    } catch {
      toast.error('İşlem başarısız');
    }
  };

  const handleDeleteTemplate = async () => {
    if (!deleteTemplateId) return;
    try {
      await api.delete(`/mail/templates/${deleteTemplateId}`);
      toast.success('Şablon silindi');
      setDeleteTemplateId(null);
      fetchAll();
    } catch {
      toast.error('Şablon silinemedi');
    }
  };

  const applyTemplate = (template: MailTemplate) => {
    setBulkSubject(template.subject);
    setBulkBody(template.body);
    toast.success(`"${template.name}" şablonu uygulandı`);
  };

  const totalLogPages = Math.ceil(logs.length / logsPerPage);
  const paginatedLogs = logs.slice((logPage - 1) * logsPerPage, logPage * logsPerPage);

  const stats = {
    totalSent: logs.reduce((s, l) => s + l.sentCount, 0),
    totalFailed: logs.reduce((s, l) => s + l.failedCount, 0),
    totalCampaigns: logs.length,
    templates: templates.length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mail Yönetimi</h1>
        <p className="text-muted-foreground">Toplu mail gönderimi ve şablon yönetimi</p>
      </div>

      {/* İstatistikler */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { title: 'Toplam Gönderilen', value: stats.totalSent, icon: Mail, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { title: 'Başarısız', value: stats.totalFailed, icon: XCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
          { title: 'Kampanya', value: stats.totalCampaigns, icon: Send, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { title: 'Şablon', value: stats.templates, icon: FileText, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        ].map((stat) => (
          <Card key={stat.title}>
            <CardContent className="pt-4">
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="compose">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="compose">Mail Oluştur</TabsTrigger>
          <TabsTrigger value="templates">Şablonlar</TabsTrigger>
          <TabsTrigger value="logs">Gönderim Geçmişi</TabsTrigger>
        </TabsList>

        {/* Mail Oluştur */}
        <TabsContent value="compose" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Toplu Mail Gönder</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Konu</Label>
                    <Input value={bulkSubject} onChange={(e) => setBulkSubject(e.target.value)} placeholder="Mail konusu" />
                  </div>
                  <div className="space-y-2">
                    <Label>İçerik</Label>
                    <Textarea
                      value={bulkBody}
                      onChange={(e) => setBulkBody(e.target.value)}
                      placeholder="Mail içeriğini buraya yazın... HTML desteklenmektedir."
                      className="min-h-[200px] font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">HTML etiketleri kullanabilirsiniz. Örn: &lt;b&gt;kalın&lt;/b&gt;, &lt;a href="..."&gt;link&lt;/a&gt;</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Alıcılar</Label>
                    <Textarea
                      value={bulkRecipients}
                      onChange={(e) => setBulkRecipients(e.target.value)}
                      placeholder="Her satıra bir email adresi veya virgülle ayırın:&#10;ali@example.com&#10;veli@example.com"
                      className="min-h-[100px] font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      {bulkRecipients
                        ? `${bulkRecipients.split(/[\n,;]/).map((e) => e.trim()).filter((e) => e.includes('@')).length} alıcı`
                        : 'Email adreslerini virgül, noktalı virgül veya her satıra bir tane girin'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <p className="text-sm text-muted-foreground">
                      {bulkRecipients.split(/[\n,;]/).map((e) => e.trim()).filter((e) => e.includes('@')).length} alıcıya gönderilecek
                    </p>
                    <Button onClick={handleSendBulk} disabled={sending}>
                      {sending
                        ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Gönderiliyor...</>
                        : <><Send className="h-4 w-4 mr-2" />Gönder</>}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Şablon Hızlı Erişim */}
            <div>
              <Card className="h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Şablon Uygula</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {templates.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">Henüz şablon yok</p>
                  ) : templates.map((tmpl) => (
                    <div key={tmpl.id} className="p-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer" onClick={() => applyTemplate(tmpl)}>
                      <p className="text-sm font-medium truncate">{tmpl.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{tmpl.subject}</p>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => handleOpenTemplate()}>
                    <Plus className="h-3 w-3 mr-1" />Yeni Şablon
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Şablonlar */}
        <TabsContent value="templates">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Mail Şablonları</CardTitle>
              <Button size="sm" onClick={() => handleOpenTemplate()}>
                <Plus className="h-4 w-4 mr-2" />Yeni Şablon
              </Button>
            </CardHeader>
            <CardContent>
              {templates.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                  Henüz şablon oluşturulmadı
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Şablon Adı</th>
                      <th className="text-left py-2 font-medium">Konu</th>
                      <th className="text-left py-2 font-medium">Tarih</th>
                      <th className="py-2 text-right font-medium">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {templates.map((tmpl) => (
                      <tr key={tmpl.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="py-3 font-medium">{tmpl.name}</td>
                        <td className="py-3 text-muted-foreground">{tmpl.subject}</td>
                        <td className="py-3 text-muted-foreground text-xs">{new Date(tmpl.createdAt).toLocaleDateString('tr-TR')}</td>
                        <td className="py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => applyTemplate(tmpl)}>
                              Uygula
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleOpenTemplate(tmpl)}>
                              <Pencil className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => setDeleteTemplateId(tmpl.id)}>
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
        </TabsContent>

        {/* Gönderim Geçmişi */}
        <TabsContent value="logs">
          <Card>
            <CardHeader><CardTitle className="text-base">Gönderim Geçmişi</CardTitle></CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">Henüz gönderim yapılmadı</div>
              ) : (
                <>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 font-medium">Konu</th>
                        <th className="text-left py-2 font-medium">Alıcı Sayısı</th>
                        <th className="text-left py-2 font-medium">Gönderilen</th>
                        <th className="text-left py-2 font-medium">Başarısız</th>
                        <th className="text-left py-2 font-medium">Tarih</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedLogs.map((log) => {
                        const recipientCount = (() => {
                          try { return JSON.parse(log.recipients).length; } catch { return 0; }
                        })();
                        return (
                          <tr key={log.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                            <td className="py-3 font-medium">{log.subject}</td>
                            <td className="py-3 text-muted-foreground">
                              <div className="flex items-center gap-1"><Users className="h-3 w-3" />{recipientCount}</div>
                            </td>
                            <td className="py-3">
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle2 className="h-3 w-3" />{log.sentCount}
                              </span>
                            </td>
                            <td className="py-3">
                              {log.failedCount > 0 ? (
                                <span className="flex items-center gap-1 text-red-500">
                                  <XCircle className="h-3 w-3" />{log.failedCount}
                                </span>
                              ) : <span className="text-muted-foreground">—</span>}
                            </td>
                            <td className="py-3 text-muted-foreground text-xs">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(log.createdAt).toLocaleString('tr-TR')}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {totalLogPages > 1 && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground pt-4">
                      <span>{logs.length} kayıt</span>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7" disabled={logPage === 1} onClick={() => setLogPage((p) => p - 1)}>
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        {Array.from({ length: totalLogPages }, (_, i) => i + 1).map((p) => (
                          <Button key={p} variant={p === logPage ? 'default' : 'outline'} size="icon" className="h-7 w-7" onClick={() => setLogPage(p)}>{p}</Button>
                        ))}
                        <Button variant="outline" size="icon" className="h-7 w-7" disabled={logPage === totalLogPages} onClick={() => setLogPage((p) => p + 1)}>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Şablon Modal */}
      <Dialog open={templateOpen} onOpenChange={setTemplateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTemplate ? 'Şablonu Düzenle' : 'Yeni Şablon'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveTemplate} className="space-y-4">
            <div className="space-y-2">
              <Label>Şablon Adı</Label>
              <Input value={templateForm.name} onChange={(e) => setTemplateForm((f) => ({ ...f, name: e.target.value }))} placeholder="Hoş Geldin Maili" required />
            </div>
            <div className="space-y-2">
              <Label>Konu</Label>
              <Input value={templateForm.subject} onChange={(e) => setTemplateForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Mail konusu" required />
            </div>
            <div className="space-y-2">
              <Label>İçerik</Label>
              <Textarea
                value={templateForm.body}
                onChange={(e) => setTemplateForm((f) => ({ ...f, body: e.target.value }))}
                placeholder="Mail içeriği... HTML desteklenir."
                className="min-h-[160px] font-mono text-sm"
                required
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setTemplateOpen(false)}>İptal</Button>
              <Button type="submit">{editingTemplate ? 'Güncelle' : 'Oluştur'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Şablon Silme Modal */}
      <Dialog open={!!deleteTemplateId} onOpenChange={() => setDeleteTemplateId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Şablonu Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu şablonu silmek istediğinizden emin misiniz?</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteTemplateId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDeleteTemplate}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}