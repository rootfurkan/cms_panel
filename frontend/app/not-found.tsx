'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home, ArrowRight } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: '#0a0a0a' }}
    >
      {/* Izgara arka plan */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Dekoratif dönen şekil */}
      <div
        className="absolute opacity-[0.04]"
        style={{
          width: '600px',
          height: '600px',
          border: '1px solid #b8955a',
          transform: mounted ? 'rotate(15deg)' : 'rotate(0deg)',
          transition: 'transform 20s linear',
          top: '50%',
          left: '50%',
          marginTop: '-300px',
          marginLeft: '-300px',
        }}
      />
      <div
        className="absolute opacity-[0.06]"
        style={{
          width: '400px',
          height: '400px',
          border: '1px solid #b8955a',
          transform: mounted ? 'rotate(-10deg)' : 'rotate(0deg)',
          transition: 'transform 15s linear',
          top: '50%',
          left: '50%',
          marginTop: '-200px',
          marginLeft: '-200px',
        }}
      />

      {/* Radyal degrade merkez */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(184,149,90,0.06) 0%, transparent 70%)',
        }}
      />

      {/* İçerik */}
      <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
        <br />
        <br />
        {/* Üst etiket */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <span className="h-px w-10" style={{ backgroundColor: '#b8955a', display: 'block' }} />
          <span
            className="text-xs tracking-[0.3em] uppercase font-medium"
            style={{ color: '#b8955a' }}
          >
            Hata 404
          </span>
          <span className="h-px w-10" style={{ backgroundColor: '#b8955a', display: 'block' }} />
        </div>

        {/* 404 büyük numara */}
        <div
          className="font-light leading-none mb-8"
          style={{
            fontSize: 'clamp(7rem, 20vw, 14rem)',
            color: 'transparent',
            WebkitTextStroke: '1px #a07d4a',
            fontFamily: "'DM Serif Display', Georgia, serif",
            letterSpacing: '-0.02em',
          }}
        >
          404
        </div>

        {/* Başlık */}
        <h1
          className="font-light mb-4"
          style={{
            fontFamily: "'DM Serif Display', Georgia, serif",
            fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
            color: 'white',
            lineHeight: 1.2,
          }}
        >
          Sayfa Bulunamadı
        </h1>

        {/* Açıklama */}
        <p
          className="text-sm leading-relaxed mb-12 font-light max-w-md mx-auto"
          style={{ color: 'rgba(255,255,255,0.45)' }}
        >
          Aradığınız sayfa kaldırılmış, taşınmış veya hiç var olmamış olabilir.
          Ana sayfaya dönerek devam edebilirsiniz.
        </p>

        {/* Butonlar */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => router.back()}
            className="group flex items-center gap-2 px-6 py-3 text-xs tracking-[0.2em] uppercase font-medium border transition-all duration-300"
            style={{
              borderColor: 'rgba(255,255,255,0.15)',
              color: 'rgba(255,255,255,0.55)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.55)';
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
            Geri Dön
          </button>

          <Link
            href="/"
            className="group flex items-center gap-2 px-6 py-3 text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300"
            style={{ backgroundColor: '#b8955a', color: '#0a0a0a' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#a07d4a')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#b8955a')}
          >
            <Home className="w-3.5 h-3.5" />
            Ana Sayfa
          </Link>
        </div>
      </div>
    </main>
  );
}
