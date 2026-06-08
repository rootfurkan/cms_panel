'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTranslation } from '@/context/TranslationContext';

interface Project {
  id: number; title: string; description?: string; image?: string;
  slug?: string; category?: { id: number; name: string }; location?: string; year?: string;
}
interface Props { portfolio: Project[]; categories?: any[]; data?: Record<string, string>; }

const defaultProjects: Project[] = [
  { id: 1, title: 'Villa Residence', description: 'Modern minimal villa', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80', category: { id:1, name: 'Konut' }, location: 'İstanbul', year: '2024' },
  { id: 2, title: 'Corporate Tower', description: 'Cam cephe ofis kulesi', image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80', category: { id:2, name: 'Ticari' }, location: 'Ankara', year: '2023' },
  { id: 3, title: 'Cultural Center', description: 'Kültür merkezi', image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=800&q=80', category: { id:3, name: 'Kültürel' }, location: 'İzmir', year: '2023' },
  { id: 4, title: 'Riverside Hotel', description: 'Nehir kenarı butik otel', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80', category: { id:4, name: 'Otelcilik' }, location: 'Antalya', year: '2022' },
  { id: 5, title: 'Urban Park', description: 'Kent parkı peyzaj', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', category: { id:1, name: 'Konut' }, location: 'Bursa', year: '2022' },
];

export default function PortfolioSection({ portfolio, categories, data = {} }: Props) {
  const { lang } = useTranslation();
  const t = (tr: string, en: string) => lang === 'en' ? en : tr;

  const active = portfolio?.length > 0 ? portfolio : defaultProjects;
  const allLabel = t('Tümü', 'All');
  const allCats = [allLabel, ...Array.from(new Set(active.filter(p => p.category).map(p => p.category!.name)))];
  const [activeFilter, setActiveFilter] = useState(allLabel);
  const [hovered, setHovered] = useState<number | null>(null);

  const filtered = activeFilter === allLabel ? active : active.filter(p => p.category?.name === activeFilter);

  return (
    <section className="relative py-32 overflow-hidden" style={{ backgroundColor: 'var(--theme-bg)' }}>
      <div className="grid-bg absolute inset-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 mb-5"
            >
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                {data.portfolio_eyebrow || t('Seçili Çalışmalar', 'Selected Works')}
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
                color: 'var(--theme-dark)',
              }}
            >
              {data.portfolio_title || t('Projelerimiz', 'Our Projects')}
            </motion.h2>
          </div>
          <Link
            href="/projeler"
            className="group flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-medium"
            style={{ color: 'var(--theme-dark)' }}
          >
            {t('Tüm Projeler', 'All Projects')} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {allCats.length > 1 && (
          <div className="flex flex-wrap gap-3 mb-12">
            {allCats.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className="text-xs tracking-[0.2em] uppercase px-5 py-2 border transition-all duration-300 font-medium"
                style={{
                  borderColor: activeFilter === cat ? 'var(--theme-primary)' : 'rgba(10,10,10,0.2)',
                  backgroundColor: activeFilter === cat ? 'var(--theme-primary)' : 'transparent',
                  color: activeFilter === cat ? 'white' : 'var(--theme-dark)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, 6).map((project, i) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className={i === 0 ? 'md:col-span-2' : ''}
              >
              <Link
                href={project.slug ? `/projeler/${project.slug}` : '/projeler'}
                className="group relative overflow-hidden cursor-pointer block"
                style={{ aspectRatio: i === 0 ? '16/9' : '4/3' }}
                onMouseEnter={() => setHovered(project.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <img
                  src={project.image || 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80'}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    background: 'linear-gradient(to top, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0.3) 50%, transparent 100%)',
                    opacity: hovered === project.id ? 1 : 0.55,
                  }}
                />
                {project.category && (
                  <div className="absolute top-4 left-4 text-xs tracking-[0.2em] uppercase px-3 py-1 font-medium" style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}>
                    {project.category.name}
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <AnimatePresence>
                    {hovered === project.id && project.location && (
                      <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-xs tracking-[0.2em] uppercase mb-2 font-medium"
                        style={{ color: 'var(--theme-primary)' }}
                      >
                        {project.location}{project.year ? ` — ${project.year}` : ''}
                      </motion.p>
                    )}
                  </AnimatePresence>
                  <div className="flex items-end justify-between">
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: i === 0 ? '1.8rem' : '1.3rem', lineHeight: 1.1, color: 'white' }}>
                      {project.title}
                    </h3>
                    <AnimatePresence>
                      {hovered === project.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          className="w-10 h-10 flex items-center justify-center shrink-0 ml-3"
                          style={{ backgroundColor: 'var(--theme-primary)' }}
                        >
                          <ArrowUpRight className="w-4 h-4 text-white" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
