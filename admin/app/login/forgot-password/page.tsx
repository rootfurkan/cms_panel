'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import LeftPanel from '../_components/LeftPanel';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      toast.error('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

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

          {sent ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-gray-100">
                <CheckCircle className="w-8 h-8 text-gray-900" />
              </div>
              <h2 className="text-xl font-semibold mb-2 text-gray-900">E-posta Gönderildi</h2>
              <p className="text-sm leading-relaxed mb-6 text-gray-500">
                Kayıtlı bir hesap varsa{' '}
                <strong className="text-gray-800">{email}</strong>{' '}
                adresine sıfırlama bağlantısı gönderdik. Gelen kutunuzu ve spam klasörünüzü kontrol edin.
              </p>
              <p className="text-xs text-gray-400">Bağlantı <strong>1 saat</strong> geçerlidir.</p>
              <button
                onClick={() => { setEmail(''); setSent(false); }}
                className="mt-6 text-sm font-medium text-gray-900 hover:text-gray-500 transition-colors"
              >
                Farklı bir e-posta dene
              </button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold mb-1 text-gray-900">Şifremi Unuttum</h1>
              <p className="text-sm mb-8 text-gray-500">
                Kayıtlı e-posta adresinizi girin, size sıfırlama bağlantısı gönderelim.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-gray-700">E-posta Adresi</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@sirket.com"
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
                      Gönderiliyor...
                    </span>
                  ) : (
                    'Sıfırlama Bağlantısı Gönder'
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
