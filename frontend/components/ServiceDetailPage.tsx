'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { sanitizeSvgIcon } from '@/lib/sanitize';
import ShortcodeContent from '@/components/ShortcodeContent';

interface Service {
  id: number;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  icon?: string;
  image?: string;
  isActive: boolean;
}

interface Props {
  service: Service;
  related: Service[];
  settings: Record<string, string>;
}

const ICONS = ['⬡', '◻', '◈', '◇', '⬢', '◆', '△', '○'];

export default function ServiceDetailPage({ service, related }: Props) {
  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative h-[55vh] min-h-[420px] overflow-hidden" style={{ backgroundColor: 'var(--theme-dark)' }}>
        {service.image && (
          <img
            src={service.image}
            alt={service.title}
            className="w-full h-full object-cover opacity-50"
          />
        )}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.4) 60%, transparent 100%)' }}
        />

        {/* Grid bg overlay */}
        <div className="grid-bg-dark absolute inset-0 opacity-60" />

        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-6 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/hizmetler"
              className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium mb-6"
              style={{ color: 'var(--theme-primary)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tüm Hizmetler
            </Link>

            {service.icon && (
              <div className="mb-4">
                {service.icon.trim().startsWith('<') ? (
                  <div
                    style={{ color: 'var(--theme-primary)', width: '48px', height: '48px' }}
                    dangerouslySetInnerHTML={{ __html: sanitizeSvgIcon(service.icon) }}
                  />
                ) : (
                  <span className="text-5xl" style={{ color: 'var(--theme-primary)', fontFamily: 'serif' }}>
                    {service.icon}
                  </span>
                )}
              </div>
            )}

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.5rem, 6vw, 5rem)',
                lineHeight: 1,
                color: 'white',
              }}
            >
              {service.title}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── İçerik ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

            {/* Sol: açıklama + içerik */}
            <div className="lg:col-span-2">
              {service.description && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-xl font-light leading-relaxed mb-10"
                  style={{ color: '#3a2c1e' }}
                >
                  {service.description}
                </motion.p>
              )}

              {service.content && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="
                    prose prose-lg max-w-none
                    prose-headings:font-semibold
                    prose-h2:text-2xl prose-h3:text-xl
                    prose-p:leading-relaxed prose-p:font-light
                    prose-a:text-[#b8955a] prose-a:no-underline hover:prose-a:underline
                    prose-blockquote:border-l-[#b8955a] prose-blockquote:italic
                    prose-ul:list-disc prose-ol:list-decimal
                    prose-li:leading-relaxed
                    prose-hr:border-[rgba(var(--theme-primary-rgb),0.3)]
                    prose-img:rounded
                  "
                  style={{ color: '#2a1f14' }}
                >
                  <ShortcodeContent content={service.content} />
                </motion.div>
              )}
            </div>

            {/* Sağ: diğer hizmetler */}
            {related.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-4"
              >
                <div className="border p-8" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.25)' }}>
                  <h3
                    className="text-xs tracking-[0.3em] uppercase font-medium pb-4 border-b mb-6"
                    style={{ color: 'var(--theme-primary)', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                  >
                    Diğer Hizmetler
                  </h3>
                  <div className="space-y-4">
                    {related.map((s, i) => (
                      <Link
                        key={s.id}
                        href={`/hizmetler/${s.slug}`}
                        className="flex items-center gap-3 group"
                      >
                        <span
                          className="text-2xl flex-shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"
                          style={{ color: 'var(--theme-primary)', fontFamily: 'serif' }}
                        >
                          {s.icon && !s.icon.trim().startsWith('<') ? s.icon : ICONS[i % ICONS.length]}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-sm font-medium transition-colors duration-300"
                            style={{ color: '#2a1f14' }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--theme-primary)')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '#2a1f14')}
                          >
                            {s.title}
                          </p>
                          {s.description && (
                            <p className="text-xs font-light mt-0.5 line-clamp-1" style={{ color: 'var(--theme-text-muted)' }}>
                              {s.description}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ color: 'var(--theme-primary)' }} />
                      </Link>
                    ))}
                  </div>

                  <Link
                    href="/hizmetler"
                    className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium mt-8 pt-6 border-t"
                    style={{ color: 'var(--theme-primary)', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                  >
                    Tüm Hizmetler
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── Diğer hizmetler grid (dark) ── */}
      {related.length > 0 && (
        <section className="py-20" style={{ backgroundColor: 'var(--theme-dark)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-4 mb-12">
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                Diğer Hizmetler
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Link
                    href={`/hizmetler/${s.slug}`}
                    className="group block relative p-8 overflow-hidden"
                    style={{ border: '1px solid rgba(var(--theme-primary-rgb),0.15)' }}
                  >
                    {/* Hover fill */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{ backgroundColor: 'rgba(var(--theme-primary-rgb),0.07)' }}
                    />
                    {/* Top border accent */}
                    <div
                      className="absolute top-0 left-0 w-0 h-px group-hover:w-full transition-all duration-500 pointer-events-none"
                      style={{ backgroundColor: 'var(--theme-primary)' }}
                    />

                    <div className="relative z-10">
                      <div className="text-3xl mb-4" style={{ color: 'var(--theme-primary)', fontFamily: 'serif' }}>
                        {s.icon && !s.icon.trim().startsWith('<') ? s.icon : ICONS[i % ICONS.length]}
                      </div>
                      <h4
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.2rem',
                          color: 'white',
                          lineHeight: 1.2,
                        }}
                      >
                        {s.title}
                      </h4>
                      {s.description && (
                        <p className="text-xs font-light mt-2 line-clamp-2" style={{ color: 'rgba(255,255,255,0.45)' }}>
                          {s.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <ArrowUpRight className="w-3.5 h-3.5" style={{ color: 'var(--theme-primary)' }} />
                        <span className="text-xs tracking-widest uppercase" style={{ color: 'var(--theme-primary)' }}>Detay</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
