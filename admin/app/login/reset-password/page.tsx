'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import LeftPanel from '../_components/LeftPanel';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) toast.error('Geçersiz sıfırlama bağlantısı');
  }, [token]);

  const passwordStrength = () => {
    if (password.length === 0) return null;
    if (password.length < 6) return 'weak';
    if (password.length < 10 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) return 'medium';
    return 'strong';
  };

  const strength = passwordStrength();
  const strengthConfig = {
    weak:   { label: 'Zayıf',  color: '#ef4444', bars: 1 },
    medium: { label: 'Orta',   color: '#f59e0b', bars: 2 },
    strong: { label: 'Güçlü', color: '#22c55e', bars: 3 },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Şifreler eşleşmiyor'); return; }
    if (password.length < 6)  { toast.error('Şifre en az 6 karakter olmalıdır'); return; }
    if (!token)                { toast.error('Geçersiz sıfırlama bağlantısı'); return; }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Bağlantı süresi dolmuş olabilir.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-gray-100">
          <AlertCircle className="w-8 h-8 text-gray-900" />
        </div>
        <h2 className="text-xl font-semibold mb-2 text-gray-900">Geçersiz Bağlantı</h2>
        <p className="text-sm mb-6 text-gray-500">Bu sıfırlama bağlantısı geçersiz veya süresi dolmuş.</p>
        <Link
          href="/login/forgot-password"
          className="text-sm font-medium text-gray-900 hover:text-gray-500 transition-colors"
        >
          Yeni bağlantı talep et
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-gray-100">
          <CheckCircle className="w-8 h-8 text-gray-900" />
        </div>
        <h2 className="text-xl font-semibold mb-2 text-gray-900">Şifre Güncellendi</h2>
        <p className="text-sm mb-6 text-gray-500">
          Şifreniz başarıyla değiştirildi. Yeni şifrenizle giriş yapabilirsiniz.
        </p>
        <button
          onClick={() => router.push('/login')}
          className="w-full py-2.5 text-sm font-semibold rounded-lg bg-gray-900 text-white hover:bg-black transition-all duration-200"
        >
          Giriş Sayfasına Git
        </button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold mb-1 text-gray-900">Yeni Şifre Belirle</h1>
      <p className="text-sm mb-8 text-gray-500">Lütfen hesabınız için güçlü bir şifre oluşturun.</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Yeni şifre */}
        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-700">Yeni Şifre</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              required
              minLength={6}
              className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 rounded-lg outline-none bg-gray-50 text-gray-900 transition-all duration-200"
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#000';
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,0,0,0.06)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.backgroundColor = '#f9fafb';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {strength && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-1 flex-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor:
                        i <= strengthConfig[strength].bars ? strengthConfig[strength].color : '#e5e7eb',
                    }}
                  />
                ))}
              </div>
              <p className="text-xs" style={{ color: strengthConfig[strength].color }}>
                {strengthConfig[strength].label}
              </p>
            </div>
          )}
        </div>

        {/* Şifre tekrar */}
        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-700">Şifre Tekrar</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Şifrenizi tekrar girin"
              required
              className="w-full pl-10 pr-10 py-2.5 text-sm border rounded-lg outline-none bg-gray-50 text-gray-900 transition-all duration-200"
              style={{ borderColor: confirm && confirm !== password ? '#ef4444' : '#e5e7eb' }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = confirm && confirm !== password ? '#ef4444' : '#000';
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(0,0,0,0.06)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = confirm && confirm !== password ? '#ef4444' : '#e5e7eb';
                e.currentTarget.style.backgroundColor = '#f9fafb';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {confirm && confirm !== password && (
            <p className="text-xs mt-1 text-red-500">Şifreler eşleşmiyor</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || (!!confirm && confirm !== password)}
          className="w-full py-2.5 text-sm font-semibold rounded-lg bg-gray-900 text-white hover:bg-black disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Güncelleniyor...
            </span>
          ) : (
            'Şifreyi Güncelle'
          )}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex">
      <LeftPanel />
      <div className="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-100">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm mb-8 text-gray-400 hover:text-gray-900 transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Giriş sayfasına dön
          </Link>
          <Suspense fallback={<div className="text-sm text-gray-400">Yükleniyor...</div>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
