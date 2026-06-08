'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import LeftPanel from './_components/LeftPanel';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      setAuth(res.data.user, res.data.accessToken, res.data.refreshToken, remember);
      toast.success('Giriş başarılı');
      router.push('/dashboard');
    } catch {
      toast.error('Geçersiz e-posta veya şifre');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <LeftPanel />

      {/* ── Sağ: form ── */}
      <div className="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-100">

          {/* Mobil logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-8 h-8 flex items-center justify-center bg-black">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold uppercase text-black" style={{ letterSpacing: '0.2em' }}>
              CMS Panel
            </span>
          </div>

          <h1 className="text-2xl font-semibold mb-1 text-gray-900">Tekrar hoş geldiniz</h1>
          <p className="text-sm mb-8 text-gray-500">Devam etmek için hesabınıza giriş yapın.</p>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* E-posta */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">E-posta</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="info@sirket.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg outline-none bg-gray-50 text-gray-900 transition-all duration-200"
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
              </div>
            </div>

            {/* Şifre */}
            <div>
              <label className="block text-sm font-medium mb-1.5 text-gray-700">Şifre</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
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
            </div>

            {/* Beni hatırla + Şifremi unuttum */}
            <div className="flex items-center justify-between">
              <label
                className="flex items-center gap-2 cursor-pointer select-none"
                onClick={() => setRemember(!remember)}
              >
                <div
                  className="w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors duration-150"
                  style={{
                    borderColor: remember ? '#0d0d0d' : '#d1d5db',
                    backgroundColor: remember ? '#0d0d0d' : 'transparent',
                  }}
                >
                  {remember && (
                    <svg className="w-2.5 h-2.5" viewBox="0 0 10 8" fill="none">
                      <path
                        d="M1 4L3.5 6.5L9 1"
                        stroke="white"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                <span className="text-sm text-gray-500">Beni hatırla</span>
              </label>

              <Link
                href="/login/forgot-password"
                className="text-sm font-medium text-gray-900 hover:text-gray-500 transition-colors duration-150"
              >
                Şifremi unuttum
              </Link>
            </div>

            {/* Giriş butonu */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold rounded-lg bg-gray-900 text-white hover:bg-black disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                    <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  Giriş yapılıyor...
                </span>
              ) : (
                'Giriş Yap'
              )}
            </button>
          </form>

          <p className="text-xs text-center mt-8 text-gray-400">
            &copy; {new Date().getFullYear()} Spiffy Kurumsal. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </div>
  );
}
