'use client';

import { useEffect, useRef } from 'react';

// Kod tokenları — tek karakter ve kısa anahtar kelimeler karışımı
const TOKENS = [
  'const', 'let', 'var', '=>', 'fn', 'if', 'else',
  '{', '}', '()', '[]', '<>', '/>', '&&', '||', '!',
  'async', 'await', 'return', 'true', 'false', 'null',
  '===', '!==', '...', 'type', 'import', 'export',
  'class', 'new', 'void', 'this', '0', '1', '/', '+',
  'interface', 'string', 'number', 'boolean', 'any',
];

export default function CodeRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const FONT_SIZE = 11;
    const COL_W = 30; // Her sütun genişliği (px) — token uzunluğunu karşılar

    // Sütun verileri
    let cols = 0;
    let drops: number[] = [];   // her sütunun mevcut y pozisyonu (satır sayısı cinsinden)
    let speeds: number[] = [];  // her sütunun düşme hızı

    const setup = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      cols = Math.ceil(canvas.width / COL_W);

      drops = Array.from({ length: cols }, () =>
        // Başlangıçta ekran dışında rastgele konumda başlat
        -Math.random() * (canvas.height / FONT_SIZE),
      );
      speeds = Array.from({ length: cols }, () => 0.25 + Math.random() * 0.6);

      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    let animId: number;
    let lastTime = 0;

    const draw = (now: number) => {
      // ~18 fps'de çalıştır — fazla CPU harcamamak için
      if (now - lastTime < 55) {
        animId = requestAnimationFrame(draw);
        return;
      }
      lastTime = now;

      // Karartma katmanı — izin oluşturur (değer küçükse = uzun iz)
      ctx.fillStyle = 'rgba(10, 10, 10, 0.12)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${FONT_SIZE}px "Courier New", "Lucida Console", monospace`;
      ctx.textBaseline = 'top';

      drops.forEach((y, i) => {
        const yPx = Math.floor(y) * FONT_SIZE;
        const x = i * COL_W;
        const token = TOKENS[Math.floor(Math.random() * TOKENS.length)];

        // Baş karakter — parlak beyaz
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillText(token, x, yPx);

        // Bir sonraki token (hafif gri iz)
        const prevToken = TOKENS[Math.floor(Math.random() * TOKENS.length)];
        ctx.fillStyle = 'rgba(180, 180, 180, 0.25)';
        ctx.fillText(prevToken, x, yPx - FONT_SIZE * 2);

        // Alt sınıra ulaştığında rastgele sıfırla
        if (yPx > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i] += speeds[i];
      });

      animId = requestAnimationFrame(draw);
    };

    setup();
    animId = requestAnimationFrame(draw);

    const ro = new ResizeObserver(() => setup());
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
}
