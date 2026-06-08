'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

interface Project {
  id: number;
  title: string;
  slug: string;
  description?: string;
  image?: string;
  category?: { id: number; name: string };
  client?: string;
  date?: string;
  isActive: boolean;
  order: number;
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Props {
  portfolio: Project[];
  categories: Category[];
  pageData: Record<string, string>;
  settings: Record<string, string>;
}

export default function ProjectsPage({ portfolio, categories, pageData }: Props) {
  const label = pageData.description || 'Seçili Çalışmalar';
  const title = pageData.title || 'Projelerimiz';
  const subtitle = pageData.subtitle || '';
  const filterAllLabel = pageData.filter_all_label || 'Tümü';
  const emptyMessage = pageData.empty_message || 'Bu kategoride henüz proje bulunmuyor.';

  const active = portfolio.filter((p) => p.isActive);
  const [activeFilter, setActiveFilter] = useState(filterAllLabel);
  const [hovered, setHovered] = useState<number | null>(null);

  // Kategorileri CMS'ten ya da projelerden çek
  const catNames = categories.length > 0
    ? categories.map((c) => c.name)
    : Array.from(new Set(active.filter((p) => p.category).map((p) => p.category!.name)));

  const allFilters = [filterAllLabel, ...catNames];

  const filtered = activeFilter === filterAllLabel
    ? active
    : active.filter((p) => p.category?.name === activeFilter);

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

      {/* ── Grid ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">

          {/* Filtreler */}
          {allFilters.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap gap-3 mb-14"
            >
              {allFilters.map((cat) => (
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
            </motion.div>
          )}

          {/* Projeler */}
          {filtered.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 text-sm font-light"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {emptyMessage}
            </motion.p>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {filtered.map((project, i) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, delay: i * 0.04 }}
                  >
                  <Link
                    href={`/projeler/${project.slug}`}
                    className="group relative overflow-hidden cursor-pointer block"
                    style={{ aspectRatio: '4/3' }}
                    onMouseEnter={() => setHovered(project.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <img
                      src={project.image || 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80'}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    {/* Overlay */}
                    <div
                      className="absolute inset-0 transition-opacity duration-500"
                      style={{
                        background: 'linear-gradient(to top, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0.3) 55%, transparent 100%)',
                        opacity: hovered === project.id ? 1 : 0.55,
                      }}
                    />

                    {/* Kategori badge */}
                    {project.category && (
                      <div
                        className="absolute top-4 left-4 text-xs tracking-[0.2em] uppercase px-3 py-1 font-medium"
                        style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                      >
                        {project.category.name}
                      </div>
                    )}

                    {/* İçerik */}
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <AnimatePresence>
                        {hovered === project.id && project.client && (
                          <motion.p
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-xs tracking-[0.2em] uppercase mb-2 font-medium"
                            style={{ color: 'var(--theme-primary)' }}
                          >
                            {project.client}
                          </motion.p>
                        )}
                      </AnimatePresence>

                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h3
                            style={{
                              fontFamily: 'var(--font-heading)',
                              fontSize: '1.3rem',
                              lineHeight: 1.1,
                              color: 'white',
                            }}
                          >
                            {project.title}
                          </h3>
                          {project.description && (
                            <p
                              className="text-xs font-light mt-1 line-clamp-2"
                              style={{ color: 'rgba(255,255,255,0.6)' }}
                            >
                              {project.description}
                            </p>
                          )}
                        </div>

                        <AnimatePresence>
                          {hovered === project.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.7 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.7 }}
                              className="w-10 h-10 flex items-center justify-center flex-shrink-0"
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
          )}

          {/* Toplam */}
          {active.length > 0 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center mt-12 text-xs tracking-[0.2em] uppercase font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {filtered.length} / {active.length} proje gösteriliyor
            </motion.p>
          )}
        </div>
      </section>
    </main>
  );
}
