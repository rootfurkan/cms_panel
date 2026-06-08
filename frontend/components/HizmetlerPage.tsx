'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { sanitizeSvgIcon } from '@/lib/sanitize';

interface Service {
  id: number;
  title: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  isActive: boolean;
  order: number;
}

interface Props {
  services: Service[];
  pageData: Record<string, string>;
  settings: Record<string, string>;
}

const ICONS = ['⬡', '◻', '◈', '◇', '⬢', '◆', '△', '○'];

export default function HizmetlerPage({ services, pageData }: Props) {
  const label = pageData.description || 'Uzmanlık Alanları';
  const title = pageData.title || 'Hizmetlerimiz';
  const subtitle = pageData.subtitle || '';

  const active = services.filter((s) => s.isActive);

  return (
    <main>
      {/* ── Hero ── */}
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
                {label}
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
            {subtitle && (
              <p className="mt-6 text-base font-light max-w-xl" style={{ color: 'var(--theme-text)' }}>
                {subtitle}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── Hizmetler Grid ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--theme-dark)' }}>
        <div className="grid-bg-dark absolute inset-0 opacity-60 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6">
          {active.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 text-sm font-light"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              Henüz hizmet bulunmuyor.
            </motion.p>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              style={{ border: '1px solid rgba(var(--theme-primary-rgb),0.1)' }}
            >
              {active.map((service, i) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.07 }}
                >
                  <Link
                    href={`/hizmetler/${service.slug}`}
                    className="group relative p-10 cursor-pointer overflow-hidden block h-full"
                    style={{
                      borderRight: '1px solid rgba(var(--theme-primary-rgb),0.1)',
                      borderBottom: '1px solid rgba(var(--theme-primary-rgb),0.1)',
                    }}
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
                      {/* Number */}
                      <div
                        className="text-xs font-mono mb-6 opacity-40 group-hover:opacity-100 transition-opacity duration-300"
                        style={{ color: 'var(--theme-primary)' }}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </div>

                      {/* Icon */}
                      {service.icon && service.icon.trim().startsWith('<') ? (
                        <div
                          className="mb-5 transition-transform duration-300 group-hover:-translate-y-1"
                          style={{ color: 'var(--theme-primary)', width: '40px', height: '40px' }}
                          dangerouslySetInnerHTML={{ __html: sanitizeSvgIcon(service.icon) }}
                        />
                      ) : (
                        <div
                          className="text-4xl mb-5 transition-transform duration-300 group-hover:-translate-y-1"
                          style={{ color: 'var(--theme-primary)', fontFamily: 'serif' }}
                        >
                          {service.icon || ICONS[i % ICONS.length]}
                        </div>
                      )}

                      <h3
                        className="mb-4"
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.3rem',
                          lineHeight: 1.2,
                          color: 'white',
                        }}
                      >
                        {service.title}
                      </h3>

                      {service.description && (
                        <p
                          className="text-sm leading-relaxed font-light"
                          style={{ color: 'rgba(255,255,255,0.45)' }}
                        >
                          {service.description}
                        </p>
                      )}

                      <div className="mt-8 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                        <ArrowUpRight className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
                        <span className="text-xs tracking-widest uppercase" style={{ color: 'var(--theme-primary)' }}>
                          Detay
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {active.length > 0 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center mt-12 text-xs tracking-[0.2em] uppercase font-medium"
              style={{ color: 'rgba(255,255,255,0.3)' }}
            >
              {active.length} hizmet
            </motion.p>
          )}
        </div>
      </section>
    </main>
  );
}
