'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { sanitizeSvgIcon } from '@/lib/sanitize';
import { useTranslation } from '@/context/TranslationContext';

interface Service { id: number; title: string; description: string; icon?: string; slug?: string; }
interface Props { services: Service[]; data: Record<string, string>; }

const ICONS = ['⬡', '◻', '◈', '◇', '⬢', '◆', '△', '○'];

const defaultServices: Service[] = [
  { id: 1, title: 'Mimari Tasarım', description: 'Özgün ve işlevsel mimari tasarım çözümleri ile hayalinizdeki yapıyı gerçeğe dönüştürüyoruz.', icon: '⬡' },
  { id: 2, title: 'İç Mimarlık', description: 'Yaşam alanlarınızı estetik ve konforun mükemmel uyumuna kavuşturan iç mekan tasarımları.', icon: '◻' },
  { id: 3, title: 'Peyzaj Tasarımı', description: 'Doğa ile mimariyi harmanlayan sürdürülebilir peyzaj projeleri.', icon: '◈' },
  { id: 4, title: 'Proje Yönetimi', description: 'Başlangıçtan teslimata kadar profesyonel proje yönetimi.', icon: '◇' },
  { id: 5, title: 'Restorasyon', description: 'Tarihi yapıların özgün dokusunu koruyarak modern kullanıma uyarlıyoruz.', icon: '⬢' },
  { id: 6, title: 'Kentsel Tasarım', description: 'Sürdürülebilir ve yaşanabilir kentler için kapsamlı kentsel planlama.', icon: '◆' },
];

export default function ServicesSection({ services, data }: Props) {
  const { lang } = useTranslation();
  const t = (tr: string, en: string) => lang === 'en' ? en : tr;
  const active = services?.length > 0 ? services : defaultServices;

  return (
    <section
      className="relative py-32 overflow-hidden"
      style={{ backgroundColor: 'var(--theme-dark)' }}
    >
      <div className="grid-bg-dark absolute inset-0 opacity-100" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-20 gap-8">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 mb-5"
            >
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                {data.services_eyebrow || 'Uzmanlık Alanları'}
              </span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
                lineHeight: 1.05,
                color: 'white',
              }}
            >
              {data.services_title || 'Sunduğumuz'}<br />
              <em style={{ color: 'var(--theme-primary)' }}>{data.services_subtitle || 'Hizmetler'}</em>
            </motion.h2>
          </div>
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <Link
              href="/hizmetler"
              className="group flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-medium transition-colors duration-300"
              style={{ color: 'rgba(255,255,255,0.5)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--theme-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
            >
              {t('Tüm Hizmetler', 'All Services')}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>
        </div>

        {/* Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          style={{ border: '1px solid rgba(184,149,90,0.1)' }}
        >
          {active.slice(0, 6).map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
            >
            <Link
              href={service.slug ? `/hizmetler/${service.slug}` : '/hizmetler'}
              className="group relative p-10 cursor-pointer overflow-hidden block"
              style={{ borderRight: '1px solid rgba(184,149,90,0.1)', borderBottom: '1px solid rgba(184,149,90,0.1)' }}
            >
              {/* Hover fill */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ backgroundColor: 'rgba(var(--theme-primary-rgb),0.07)' }}
              />

              {/* Corner accent */}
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
                  className="mb-4 transition-colors duration-300"
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.3rem',
                    lineHeight: 1.2,
                    color: 'white',
                  }}
                >
                  {service.title}
                </h3>

                <p
                  className="text-sm leading-relaxed font-light"
                  style={{ color: 'rgba(255,255,255,0.45)' }}
                >
                  {service.description}
                </p>

                <div
                  className="mt-8 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0"
                >
                  <ArrowUpRight className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
                  <span className="text-xs tracking-widest uppercase" style={{ color: 'var(--theme-primary)' }}>{t('Detay', 'Detail')}</span>
                </div>
              </div>
            </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}