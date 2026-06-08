'use client';

import { useEffect, useRef, useState } from 'react';

interface Reference {
  id: number;
  name: string;
  logo: string;
  url?: string;
}

interface Settings {
  references_speed?: string;
  references_per_view?: string;
  references_per_group?: string;
  references_autoplay?: string;
}

interface Props {
  references: Reference[];
  settings?: Settings;
  data?: Record<string, string>;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

function getLogoUrl(logo: string) {
  if (!logo) return '';
  if (logo.startsWith('http')) return logo;
  return `${API_BASE}${logo}`;
}

export default function ReferencesSection({ references, settings = {}, data = {} }: Props) {
  const perView = Math.max(1, parseInt(settings.references_per_view || '5'));
  const perGroup = Math.max(1, parseInt(settings.references_per_group || '1'));
  const speed = Math.max(500, parseInt(settings.references_speed || '3000'));
  const autoplay = settings.references_autoplay !== 'false';

  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const items = references.length > 0 ? references : [];
  if (items.length === 0) return null;

  // Sadece items > perView olduğunda carousel/tekrar gerekir
  const needsScroll = items.length > perView;
  const repeated = needsScroll && items.length < perView * 2 ? [...items, ...items, ...items] : items;
  const displayItems = needsScroll ? repeated : items;
  const maxIndex = Math.max(0, repeated.length - perView);

  const next = () => setCurrent((c) => (c + perGroup > maxIndex ? 0 : c + perGroup));
  const prev = () => setCurrent((c) => (c - perGroup < 0 ? maxIndex : c - perGroup));

  useEffect(() => {
    if (!autoplay || items.length <= perView) return;
    intervalRef.current = setInterval(next, speed);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [autoplay, speed, perView, maxIndex]);

  const pauseAutoplay = () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  const resumeAutoplay = () => {
    if (!autoplay || items.length <= perView) return;
    intervalRef.current = setInterval(next, speed);
  };

  const itemWidthPct = 100 / perView;

  return (
    <section className="py-16 border-t" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.15)', backgroundColor: 'var(--theme-dark)' }}>
      <div className="max-w-6xl mx-auto px-6">
        {/* Başlık */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <span className="h-px flex-1 max-w-16" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
          <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
            {data.references_eyebrow || 'Referanslarımız'}
          </span>
          <span className="h-px flex-1 max-w-16" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
        </div>
        <br />

        {/* Carousel */}
        <div className="relative" onMouseEnter={pauseAutoplay} onMouseLeave={resumeAutoplay}>
          <div className="overflow-hidden">
            <div
              className={`flex transition-transform duration-500 ease-in-out${!needsScroll ? ' justify-center' : ''}`}
              style={{ transform: `translateX(-${current * itemWidthPct}%)` }}
            >
              {displayItems.map((ref, idx) => (
                <div
                  key={`${ref.id}-${idx}`}
                  className="flex-shrink-0 flex items-center justify-center px-6"
                  style={{ width: `${itemWidthPct}%` }}
                >
                  {ref.url ? (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block opacity-85 hover:opacity-100 transition-opacity duration-300"
                      title={ref.name}
                    >
                      <img
                        src={getLogoUrl(ref.logo)}
                        alt={ref.name}
                        className="max-h-12 max-w-full object-contain"
                        style={{ maxWidth: '140px' }}
                      />
                    </a>
                  ) : (
                    <div className="opacity-80 hover:opacity-100 transition-opacity duration-300" title={ref.name}>
                      <img
                        src={getLogoUrl(ref.logo)}
                        alt={ref.name}
                        className="max-h-12 max-w-full object-contain"
                        style={{ maxWidth: '140px' }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Navigasyon okları (5'ten fazla logo varsa) */}
          {items.length > perView && (
            <>
              <button
                onClick={prev}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-8 h-8 flex items-center justify-center border transition-colors duration-200"
                style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)', color: 'rgba(var(--theme-primary-rgb),0.6)', backgroundColor: 'var(--theme-dark)' }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--theme-primary)'; e.currentTarget.style.color = 'var(--theme-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(var(--theme-primary-rgb),0.3)'; e.currentTarget.style.color = 'rgba(var(--theme-primary-rgb),0.6)'; }}
              >
                ‹
              </button>
              <button
                onClick={next}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-8 h-8 flex items-center justify-center border transition-colors duration-200"
                style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)', color: 'rgba(var(--theme-primary-rgb),0.6)', backgroundColor: 'var(--theme-dark)' }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--theme-primary)'; e.currentTarget.style.color = 'var(--theme-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(var(--theme-primary-rgb),0.3)'; e.currentTarget.style.color = 'rgba(var(--theme-primary-rgb),0.6)'; }}
              >
                ›
              </button>
            </>
          )}
        </div>

        {/* Dot navigasyon */}
        {items.length > perView && (
          <div className="flex justify-center gap-1.5 mt-8">
            {Array.from({ length: Math.ceil(repeated.length / perGroup) - perView + 1 }).slice(0, Math.ceil(items.length / perGroup)).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i * perGroup)}
                className="w-1.5 h-1.5 rounded-full transition-all duration-200"
                style={{
                  backgroundColor: Math.floor(current / perGroup) === i ? 'var(--theme-primary)' : 'rgba(var(--theme-primary-rgb),0.25)',
                  transform: Math.floor(current / perGroup) === i ? 'scale(1.5)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
