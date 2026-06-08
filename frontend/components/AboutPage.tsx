'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface Props {
  data: Record<string, string>;
  settings: Record<string, string>;
}

export default function AboutPage({ data }: Props) {
  const title = data.title || 'Hakkımızda';
  const description = data.description || '';
  const image = data.image || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&q=80';
  const mission = data.mission || '';
  const vision = data.vision || '';
  const whyTitle = data.why_title || 'Neden Bizi Seçmelisiniz?';

  const values = [1, 2, 3, 4]
    .map((i) => ({ title: data[`value_${i}_title`], desc: data[`value_${i}_desc`] }))
    .filter((v) => v.title);

  const whyItems = [1, 2, 3, 4]
    .map((i) => ({ title: data[`why_${i}_title`], desc: data[`why_${i}_desc`] }))
    .filter((w) => w.title);

  return (
    <main>
      {/* ── Hero banner ── */}
      <section
        className="relative py-40 overflow-hidden grid-bg"
        style={{ backgroundColor: 'var(--theme-bg)' }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-6">
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                Biz Kimiz?
              </span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(3rem, 8vw, 6rem)',
                lineHeight: 1,
                color: 'var(--theme-dark)',
              }}
            >
              {title}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── Genel bilgi + görsel ── */}
      <section className="py-32" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <div className="relative overflow-hidden" style={{ aspectRatio: '6/4' }}>
                <img src={image} alt={title} className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0 opacity-20"
                  style={{ background: 'linear-gradient(135deg, var(--theme-primary) 0%, transparent 60%)' }}
                />
              </div>
              <div
                className="absolute -bottom-4 -right-4 w-3/4 h-3/4 border -z-10"
                style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)' }}
              />
            </motion.div>

            {description && (
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                <p
                  className="text-lg leading-relaxed font-light whitespace-pre-line"
                  style={{ color: 'var(--theme-text)' }}
                >
                  {description}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── Misyon & Vizyon ── */}
      {(mission || vision) && (
        <section className="py-24 grid-bg-dark" style={{ backgroundColor: 'var(--theme-dark)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {mission && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  className="border p-10"
                  style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.25)' }}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <span className="h-px w-8" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                    <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                      Misyonumuz
                    </span>
                  </div>
                  <p className="text-base leading-relaxed font-light whitespace-pre-line" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    {mission}
                  </p>
                </motion.div>
              )}
              {vision && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                  className="border p-10"
                  style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.25)' }}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <span className="h-px w-8" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                    <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                      Vizyonumuz
                    </span>
                  </div>
                  <p className="text-base leading-relaxed font-light whitespace-pre-line" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    {vision}
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Değerlerimiz ── */}
      {values.length > 0 && (
        <section className="py-32" style={{ backgroundColor: 'var(--theme-bg)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <div className="flex items-center gap-4 mb-5">
                <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                  Değerlerimiz
                </span>
              </div>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((v, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="border p-8"
                  style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.2)', backgroundColor: 'rgba(var(--theme-primary-rgb),0.03)' }}
                >
                  <div
                    className="w-10 h-10 flex items-center justify-center mb-6 text-xl font-light"
                    style={{ border: '1px solid rgba(var(--theme-primary-rgb),0.4)', color: 'var(--theme-primary)', fontFamily: 'var(--font-heading)' }}
                  >
                    {i + 1}
                  </div>
                  <h3
                    className="text-base font-medium mb-3"
                    style={{ color: 'var(--theme-dark)' }}
                  >
                    {v.title}
                  </h3>
                  {v.desc && (
                    <p className="text-sm font-light leading-relaxed" style={{ color: 'var(--theme-text)' }}>
                      {v.desc}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Neden Biz ── */}
      {whyItems.length > 0 && (
        <section className="py-24" style={{ backgroundColor: 'var(--theme-dark)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <div className="flex items-center gap-4 mb-5">
                <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                  Neden Biz?
                </span>
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(2rem, 4vw, 3rem)',
                  color: 'white',
                  lineHeight: 1.1,
                }}
              >
                {whyTitle}
              </h2>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {whyItems.map((w, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="flex gap-5"
                >
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                  <div>
                    <h4 className="text-sm font-medium mb-1.5" style={{ color: 'white' }}>
                      {w.title}
                    </h4>
                    {w.desc && (
                      <p className="text-sm font-light leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
                        {w.desc}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
