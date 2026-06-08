'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff, RefreshCw, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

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
  for (let i = 4; i < 16; i++) password += all[Math.floor(Math.random() * all.length)];
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

const getPasswordStrength = (password: string) => {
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
  { label: 'Özel karakter', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

useEffect(() => {
  api.get('/auth/profile').then((res) => {
    setUser(res.data);
    setProfileForm({ name: res.data.name, email: res.data.email });
  }).catch(() => toast.error('Profil yüklenemedi'));
}, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put(`/users/${user.id}`, profileForm);
      toast.success('Profil güncellendi');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Güncelleme başarısız');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Yeni şifreler eşleşmiyor');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error('Şifre en az 8 karakter olmalıdır');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put(`/users/${user.id}`, { password: passwordForm.newPassword, currentPassword: passwordForm.currentPassword });
      toast.success('Şifre güncellendi');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Şifre güncellenemedi');
    } finally {
      setSavingPassword(false);
    }
  };

  const strength = getPasswordStrength(passwordForm.newPassword);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Profil</h1>
        <p className="text-muted-foreground">Hesap bilgilerinizi yönetin</p>
      </div>

      {/* Avatar */}
      {user && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-lg font-semibold">{user.name}</p>
                <p className="text-muted-foreground">{user.email}</p>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full mt-1 inline-block">
                  {user.role === 'SUPER_ADMIN' ? 'Süper Admin' : user.role === 'EDITOR' ? 'Editör' : 'Yazar'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Profil Bilgileri */}
      <Card>
        <CardHeader><CardTitle>Profil Bilgileri</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Ad Soyad</Label>
              <Input value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={profileForm.email} onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))} required />
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={savingProfile}>{savingProfile ? 'Kaydediliyor...' : 'Kaydet'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Şifre Değiştir */}
      <Card>
        <CardHeader><CardTitle>Şifre Değiştir</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Mevcut Şifre</Label>
              <div className="relative">
                <Input
                  type={showCurrent ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((f) => ({ ...f, currentPassword: e.target.value }))}
                  className="pr-10"
                  required
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowCurrent((v) => !v)}>
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Yeni Şifre</Label>
                <Button type="button" variant="ghost" size="sm" className="h-6 text-xs gap-1" onClick={() => {
                  const pwd = generatePassword();
                  setPasswordForm((f) => ({ ...f, newPassword: pwd, confirmPassword: pwd }));
                  setShowNew(true);
                }}>
                  <RefreshCw className="h-3 w-3" />Güçlü Şifre Oluştur
                </Button>
              </div>
              <div className="relative">
                <Input
                  type={showNew ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))}
                  className="pr-10"
                  required
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowNew((v) => !v)}>
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {passwordForm.newPassword && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${strength.color}`} style={{ width: `${(strength.score / 6) * 100}%` }} />
                    </div>
                    <span className={`text-xs font-medium ${strength.score <= 2 ? 'text-red-500' : strength.score <= 3 ? 'text-orange-500' : strength.score <= 4 ? 'text-yellow-500' : 'text-green-500'}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {passwordRules.map((rule) => (
                      <div key={rule.label} className="flex items-center gap-1 text-xs">
                        {rule.test(passwordForm.newPassword) ? <Check className="h-3 w-3 text-green-500" /> : <X className="h-3 w-3 text-gray-300" />}
                        <span className={rule.test(passwordForm.newPassword) ? 'text-green-600' : 'text-muted-foreground'}>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Yeni Şifre Tekrar</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? 'text' : 'password'}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                  className={`pr-10 ${passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword ? 'border-red-500' : passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword ? 'border-green-500' : ''}`}
                  required
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowConfirm((v) => !v)}>
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordForm.confirmPassword && (
                <p className={`text-xs flex items-center gap-1 ${passwordForm.newPassword === passwordForm.confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                  {passwordForm.newPassword === passwordForm.confirmPassword
                    ? <><Check className="h-3 w-3" />Şifreler eşleşiyor</>
                    : <><X className="h-3 w-3" />Şifreler eşleşmiyor</>}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingPassword}>{savingPassword ? 'Kaydediliyor...' : 'Şifreyi Güncelle'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}