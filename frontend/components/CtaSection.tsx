'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface Props {
  data: Record<string, string>;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

function resolveImg(url?: string) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_BASE}${url}`;
}

const defaults = {
  cta1_eyebrow: 'Tasarım Felsefemiz',
  cta1_title: 'Fonksiyonel',
  cta1_subtitle: 'mimari tasarımlar',
  cta1_description: 'Estetikten ödün vermeden, ihtiyaçlara cevap veren çözümler sunuyoruz.',
  cta1_image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1200&q=80',
  cta2_eyebrow: 'Projelerimiz',
  cta2_title: 'Mekânlarınızı',
  cta2_subtitle: 'baştan yaratıyoruz.',
  cta2_description: 'Mekânlara şıklık, zarafet ve fonksiyon kazandırıyoruz.',
  cta2_btn_text: 'Bize Ulaşın',
  cta2_btn_url: '/iletisim',
  cta2_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
};

export default function CtaSection({ data }: Props) {
  const d = { ...defaults, ...Object.fromEntries(Object.entries(data).filter(([, v]) => v !== '')) };

  return (
    <>
      {/* ── CTA Blok 1: Sol metin, Sağ görsel ── */}
      <section className="relative overflow-hidden" style={{ backgroundColor: '#0f0f0f' }}>
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,#b8955a,transparent)' }} />
        <div className="max-w-7xl mx-auto px-6 py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Metin */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {d.cta1_eyebrow && (
                <div className="flex items-center gap-4">
                  <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                  <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                    {d.cta1_eyebrow}
                  </span>
                </div>
              )}
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem, 4vw, 3.2rem)', lineHeight: 1.1, color: 'white' }}>
                {d.cta1_title}
                {d.cta1_subtitle && (
                  <><br /><em style={{ color: 'rgba(255,255,255,0.45)', fontStyle: 'italic' }}>{d.cta1_subtitle}</em></>
                )}
              </h2>
              {d.cta1_description && (
                <p className="text-base leading-relaxed font-light" style={{ color: 'rgba(255,255,255,0.5)', whiteSpace: 'pre-line' }}>
                  {d.cta1_description}
                </p>
              )}
            </motion.div>

            {/* Görsel */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden"
              style={{ aspectRatio: '4/3' }}
            >
              <img
                src={resolveImg(d.cta1_image)}
                alt={d.cta1_title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 opacity-10" style={{ background: 'linear-gradient(135deg, #b8955a 0%, transparent 60%)' }} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA Blok 2: Sol görsel, Sağ metin + buton ── */}
      <section className="relative overflow-hidden" style={{ backgroundColor: '#141414' }}>
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(var(--theme-primary-rgb),0.4),transparent)' }} />
        <div className="max-w-7xl mx-auto px-6 py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Görsel */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden order-2 lg:order-1"
              style={{ aspectRatio: '4/3' }}
            >
              <img
                src={resolveImg(d.cta2_image)}
                alt={d.cta2_title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 opacity-10" style={{ background: 'linear-gradient(225deg, #b8955a 0%, transparent 60%)' }} />
            </motion.div>

            {/* Metin */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6 order-1 lg:order-2"
            >
              {d.cta2_eyebrow && (
                <div className="flex items-center gap-4">
                  <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                  <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                    {d.cta2_eyebrow}
                  </span>
                </div>
              )}
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem, 4vw, 3.2rem)', lineHeight: 1.1, color: 'white' }}>
                {d.cta2_title}
                {d.cta2_subtitle && (
                  <><br /><em style={{ color: 'rgba(255,255,255,0.45)', fontStyle: 'italic' }}>{d.cta2_subtitle}</em></>
                )}
              </h2>
              {d.cta2_description && (
                <p className="text-base leading-relaxed font-light" style={{ color: 'rgba(255,255,255,0.5)', whiteSpace: 'pre-line' }}>
                  {d.cta2_description}
                </p>
              )}
              <Link
                href={d.cta2_btn_url || '#'}
                className="group inline-flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-medium px-8 py-4 mt-2 transition-all duration-300"
                style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'white'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--theme-primary)'; }}
              >
                {d.cta2_btn_text}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
