'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Eye, EyeOff, RefreshCw, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

const roleConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  SUPER_ADMIN: { label: 'Süper Admin', variant: 'default' },
  EDITOR: { label: 'Admin', variant: 'secondary' },
  AUTHOR: { label: 'Yazar', variant: 'outline' },
};

const generatePassword = () => {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}';
  const all = upper + lower + numbers + symbols;
  let password = '';
  password += upper[Math.floor(Math.random() * upper.length)];
  password += lower[Math.floor(Math.random() * lower.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];
  for (let i = 4; i < 16; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

const getPasswordStrength = (password: string): { score: number; label: string; color: string } => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Çok Zayıf', color: 'bg-red-500' };
  if (score === 3) return { score, label: 'Zayıf', color: 'bg-orange-500' };
  if (score === 4) return { score, label: 'Orta', color: 'bg-yellow-500' };
  if (score === 5) return { score, label: 'Güçlü', color: 'bg-blue-500' };
  return { score, label: 'Çok Güçlü', color: 'bg-green-500' };
};

const passwordRules = [
  { label: 'En az 8 karakter', test: (p: string) => p.length >= 8 },
  { label: 'Büyük harf', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Küçük harf', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Rakam', test: (p: string) => /[0-9]/.test(p) },
  { label: 'Özel karakter (!@#$...)', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export default function UsersPage() {
  const { user: currentUser } = useAuthStore();
  const currentRole = currentUser?.role ?? 'AUTHOR';
  const isSuperAdmin = currentRole === 'SUPER_ADMIN';

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'EDITOR' });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch {
      toast.error('Kullanıcılar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (user?: User) => {
    if (user) {
      setEditing(user);
      setForm({ name: user.name, email: user.email, password: '', confirmPassword: '', role: user.role });
    } else {
      setEditing(null);
      setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'EDITOR' });
    }
    setShowPassword(false);
    setShowConfirm(false);
    setOpen(true);
  };

  const handleGeneratePassword = () => {
    const pwd = generatePassword();
    setForm((f) => ({ ...f, password: pwd, confirmPassword: pwd }));
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing && !form.password) {
      toast.error('Şifre zorunludur');
      return;
    }
    if (form.password && form.password !== form.confirmPassword) {
      toast.error('Şifreler eşleşmiyor');
      return;
    }
    if (form.password && form.password.length < 8) {
      toast.error('Şifre en az 8 karakter olmalıdır');
      return;
    }
    try {
      const data = editing
        ? { name: form.name, email: form.email, role: form.role, ...(form.password && { password: form.password }) }
        : { name: form.name, email: form.email, password: form.password, role: form.role };
      if (editing) {
        await api.put(`/users/${editing.id}`, data);
        toast.success('Kullanıcı güncellendi');
      } else {
        await api.post('/users', data);
        toast.success('Kullanıcı oluşturuldu');
      }
      setOpen(false);
      fetchUsers();
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(typeof msg === 'string' ? msg : Array.isArray(msg) ? msg[0] : 'İşlem başarısız');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/users/${deleteId}`);
      toast.success('Kullanıcı silindi');
      setDeleteId(null);
      fetchUsers();
    } catch {
      toast.error('Kullanıcı silinemedi');
    }
  };

  const strength = getPasswordStrength(form.password);

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kullanıcılar</h1>
          <p className="text-muted-foreground">Kullanıcıları yönetin</p>
        </div>
        <Button onClick={() => handleOpen()}>
          <Plus className="h-4 w-4 mr-2" />Yeni Kullanıcı
        </Button>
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
                  <th className="text-left py-2 font-medium">Ad Soyad</th>
                  <th className="text-left py-2 font-medium">Email</th>
                  <th className="text-left py-2 font-medium">Rol</th>
                  <th className="text-left py-2 font-medium">Durum</th>
                  <th className="text-left py-2 font-medium">Kayıt Tarihi</th>
                  <th className="py-2 font-medium text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">Kullanıcı bulunamadı</td></tr>
                ) : paginated.map((user) => (
                  <tr key={user.id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground">{user.email}</td>
                    <td className="py-3">
                      <Badge variant={roleConfig[user.role]?.variant}>{roleConfig[user.role]?.label || user.role}</Badge>
                    </td>
                    <td className="py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {user.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground text-xs">{new Date(user.createdAt).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1">
                        {(isSuperAdmin || user.role !== 'SUPER_ADMIN') && (
                          <Button variant="ghost" size="icon" onClick={() => handleOpen(user)}>
                            <Pencil className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        )}
                        {(isSuperAdmin || user.role !== 'SUPER_ADMIN') && (
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(user.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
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

      {/* Kullanıcı Ekle/Düzenle Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Ad Soyad</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{editing ? 'Yeni Şifre (boş bırakılabilir)' : 'Şifre'}</Label>
                <Button type="button" variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={handleGeneratePassword}>
                  <RefreshCw className="h-3 w-3" />Güçlü Şifre Oluştur
                </Button>
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  required={!editing}
                  className="pr-10"
                  placeholder={editing ? 'Değiştirmek istemiyorsanız boş bırakın' : ''}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Şifre Güç Göstergesi */}
              {form.password && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${strength.color}`}
                        style={{ width: `${(strength.score / 6) * 100}%` }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${
                      strength.score <= 2 ? 'text-red-500' :
                      strength.score === 3 ? 'text-orange-500' :
                      strength.score === 4 ? 'text-yellow-500' :
                      strength.score === 5 ? 'text-blue-500' : 'text-green-500'
                    }`}>{strength.label}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {passwordRules.map((rule) => (
                      <div key={rule.label} className="flex items-center gap-1 text-xs">
                        {rule.test(form.password) ? (
                          <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                        ) : (
                          <X className="h-3 w-3 text-gray-300 flex-shrink-0" />
                        )}
                        <span className={rule.test(form.password) ? 'text-green-600' : 'text-muted-foreground'}>
                          {rule.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Şifre Onayla */}
            {form.password && (
              <div className="space-y-2">
                <Label>Şifre Onayla</Label>
                <div className="relative">
                  <Input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                    className={`pr-10 ${form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-500' : form.confirmPassword && form.password === form.confirmPassword ? 'border-green-500' : ''}`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowConfirm((v) => !v)}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {form.confirmPassword && (
                  <p className={`text-xs flex items-center gap-1 ${form.password === form.confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                    {form.password === form.confirmPassword ? (
                      <><Check className="h-3 w-3" />Şifreler eşleşiyor</>
                    ) : (
                      <><X className="h-3 w-3" />Şifreler eşleşmiyor</>
                    )}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Rol</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {isSuperAdmin && <SelectItem value="SUPER_ADMIN">Süper Admin</SelectItem>}
                  <SelectItem value="EDITOR">Admin</SelectItem>
                  <SelectItem value="AUTHOR">Yazar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>İptal</Button>
              <Button type="submit">{editing ? 'Güncelle' : 'Oluştur'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Kullanıcıyı Sil</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Bu kullanıcıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete}>Sil</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}