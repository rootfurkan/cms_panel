'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

const TOKENS = [
  'const', 'let', 'var', '=>', 'fn', 'if', 'else',
  '{', '}', '()', '[]', '<>', '/>', '&&', '||', '!',
  'async', 'await', 'return', 'true', 'false', 'null',
  '===', '!==', '...', 'type', 'import', 'export',
  'class', 'new', 'void', 'this', '0', '1', '/',
  'interface', 'string', 'number', '404', 'Error',
  'catch', 'throw', 'try', 'undefined', 'NaN',
];

function CodeRainBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const FONT_SIZE = 11;
    const COL_W = 30;
    let cols = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let animId: number;

    const setup = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      cols = Math.ceil(canvas.width / COL_W);
      drops = Array.from({ length: cols }, () => -Math.random() * (canvas.height / FONT_SIZE));
      speeds = Array.from({ length: cols }, () => 0.2 + Math.random() * 0.55);
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    let lastTime = 0;
    const draw = (now: number) => {
      if (now - lastTime < 55) { animId = requestAnimationFrame(draw); return; }
      lastTime = now;

      ctx.fillStyle = 'rgba(10,10,10,0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${FONT_SIZE}px "Courier New", monospace`;
      ctx.textBaseline = 'top';

      drops.forEach((y, i) => {
        const yPx = Math.floor(y) * FONT_SIZE;
        const x = i * COL_W;
        const token = TOKENS[Math.floor(Math.random() * TOKENS.length)];

        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillText(token, x, yPx);

        const prev = TOKENS[Math.floor(Math.random() * TOKENS.length)];
        ctx.fillStyle = 'rgba(180,180,180,0.2)';
        ctx.fillText(prev, x, yPx - FONT_SIZE * 2);

        if (yPx > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i] += speeds[i];
      });

      animId = requestAnimationFrame(draw);
    };

    setup();
    animId = requestAnimationFrame(draw);

    const ro = new ResizeObserver(setup);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
    />
  );
}

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden" style={{ backgroundColor: '#0a0a0a' }}>
      {/* Arka plan animasyonu */}
      <CodeRainBg />

      {/* Orta karartma — içerik okunabilirliği */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(10,10,10,0.82) 0%, transparent 100%)',
        }}
      />

      {/* İçerik */}
      <div className="relative z-10 text-center px-6 select-none">
        {/* 404 büyük numara */}
        <div
          className="font-bold leading-none mb-6"
          style={{
            fontSize: 'clamp(8rem, 20vw, 16rem)',
            color: 'transparent',
            WebkitTextStroke: '1px white',
            fontFamily: '"Courier New", monospace',
            letterSpacing: '-0.04em',
          }}
        >
          404
        </div>

        {/* Beyaz kart */}
        <div
          className="inline-block px-10 py-8 mb-8"
          style={{
            backgroundColor: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <p
            className="text-xs tracking-[0.3em] uppercase mb-3"
            style={{ color: 'rgba(255,255,255,0.35)', fontFamily: '"Courier New", monospace' }}
          >
            // page not found
          </p>
          <h1
            className="text-2xl font-semibold mb-2"
            style={{ color: 'white', fontFamily: '"Courier New", monospace' }}
          >
            Sayfa Bulunamadı
          </h1>
          <p className="text-sm font-light" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Aradığınız sayfa mevcut değil veya taşınmış olabilir.
          </p>
        </div>

        {/* Butonlar */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-all duration-200"
            style={{
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'rgba(255,255,255,0.7)',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Geri Dön
          </button>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-all duration-200"
            style={{ backgroundColor: 'white', color: '#0a0a0a' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#e5e5e5')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
          >
            <Home className="w-4 h-4" />
            Ana Sayfa
          </Link>
        </div>

        {/* Terminal satırı */}
        <p
          className="mt-10 text-xs"
          style={{ color: 'rgba(255,255,255,0.2)', fontFamily: '"Courier New", monospace' }}
        >
          $ cd /dashboard &nbsp;→&nbsp; <span style={{ color: 'rgba(255,255,255,0.4)' }}>404 Not Found</span>
        </p>
      </div>
    </div>
  );
}
