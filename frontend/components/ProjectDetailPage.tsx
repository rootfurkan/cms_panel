'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Calendar, ChevronLeft, ChevronRight, User, Tag, X, ZoomIn } from 'lucide-react';
import ShortcodeContent from '@/components/ShortcodeContent';

interface Project {
  id: number;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  image?: string;
  gallery?: string;
  category?: { id: number; name: string };
  client?: string;
  date?: string;
  url?: string;
}

interface Props {
  project: Project;
  related: Project[];
  settings: Record<string, string>;
}

export default function ProjectDetailPage({ project, related }: Props) {
  let gallery: string[] = [];
  try { gallery = JSON.parse(project.gallery || '[]'); } catch {}

  const dateStr = project.date
    ? new Date(project.date).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long' })
    : null;

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (i: number) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);
  const prev = () => setLightboxIndex((i) => (i! - 1 + gallery.length) % gallery.length);
  const next = () => setLightboxIndex((i) => (i! + 1) % gallery.length);

  // Klavye kontrolü
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  // Lightbox açıkken scroll kilitle
  useEffect(() => {
    document.body.style.overflow = lightboxIndex !== null ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [lightboxIndex]);

  return (
    <main>
      {/* ── Hero görsel ── */}
      <section className="relative h-[60vh] min-h-[480px] overflow-hidden" style={{ backgroundColor: 'var(--theme-dark)' }}>
        {project.image && (
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover opacity-60"
          />
        )}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.4) 60%, transparent 100%)' }}
        />
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-6 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/projeler"
              className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium mb-6"
              style={{ color: 'var(--theme-primary)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tüm Projeler
            </Link>
            {project.category && (
              <div
                className="inline-block text-xs tracking-[0.2em] uppercase px-3 py-1 font-medium mb-4 ml-4"
                style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
              >
                {project.category.name}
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
              {project.title}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── İçerik ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

            {/* Sol: içerik */}
            <div className="lg:col-span-2">
              {project.description && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-xl font-light leading-relaxed mb-10"
                  style={{ color: '#3a2c1e' }}
                >
                  {project.description}
                </motion.p>
              )}

              {project.content && (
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
                  <ShortcodeContent content={project.content} />
                </motion.div>
              )}
            </div>

            {/* Sağ: meta bilgiler */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="border p-8 space-y-6" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.25)' }}>
                <h3
                  className="text-xs tracking-[0.3em] uppercase font-medium pb-4 border-b"
                  style={{ color: 'var(--theme-primary)', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                >
                  Proje Detayları
                </h3>

                {project.client && (
                  <div className="flex gap-3">
                    <User className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>Müşteri</p>
                      <p className="text-sm font-light" style={{ color: '#2a1f14' }}>{project.client}</p>
                    </div>
                  </div>
                )}

                {project.category && (
                  <div className="flex gap-3">
                    <Tag className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>Kategori</p>
                      <p className="text-sm font-light" style={{ color: '#2a1f14' }}>{project.category.name}</p>
                    </div>
                  </div>
                )}

                {dateStr && (
                  <div className="flex gap-3">
                    <Calendar className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>Tarih</p>
                      <p className="text-sm font-light" style={{ color: '#2a1f14' }}>{dateStr}</p>
                    </div>
                  </div>
                )}

                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium pt-2 border-t"
                    style={{ color: 'var(--theme-primary)', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                  >
                    Projeyi Ziyaret Et
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Galeri ── */}
      {gallery.length > 0 && (
        <section className="pb-20" style={{ backgroundColor: 'var(--theme-bg)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-4 mb-10">
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                Proje Galerisi
              </span>
              <span className="text-xs font-light ml-auto" style={{ color: 'var(--theme-text-muted)' }}>
                Görsele tıklayarak büyütebilirsiniz
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((img, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, scale: 0.97 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.07 }}
                  onClick={() => openLightbox(i)}
                  className="group relative overflow-hidden cursor-zoom-in w-full text-left"
                  style={{ aspectRatio: '4/3' }}
                >
                  <img
                    src={img}
                    alt={`${project.title} - ${i + 1}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Hover overlay */}
                  <div
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ backgroundColor: 'rgba(10,10,10,0.4)' }}
                  >
                    <div
                      className="w-12 h-12 flex items-center justify-center"
                      style={{ backgroundColor: 'var(--theme-primary)' }}
                    >
                      <ZoomIn className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  {/* Sayaç */}
                  <div
                    className="absolute bottom-3 right-3 text-xs font-medium px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ backgroundColor: 'rgba(10,10,10,0.7)', color: 'white' }}
                  >
                    {i + 1} / {gallery.length}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── İlgili projeler ── */}
      {related.length > 0 && (
        <section className="py-20" style={{ backgroundColor: 'var(--theme-dark)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-4 mb-12">
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                İlgili Projeler
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Link href={`/projeler/${p.slug}`} className="group block relative overflow-hidden" style={{ aspectRatio: '4/3' }}>
                    <img
                      src={p.image || 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80'}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.85) 0%, transparent 60%)' }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <h4
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.2rem',
                          color: 'white',
                          lineHeight: 1.1,
                        }}
                      >
                        {p.title}
                      </h4>
                      {p.category && (
                        <p className="text-xs mt-1 font-medium" style={{ color: 'var(--theme-primary)' }}>{p.category.name}</p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-100 flex items-center justify-center"
            style={{ backgroundColor: 'rgba(5,5,5,0.95)' }}
            onClick={closeLightbox}
          >
            {/* Kapat */}
            <button
              onClick={closeLightbox}
              className="absolute top-5 right-5 z-10 w-10 h-10 flex items-center justify-center transition-colors duration-200"
              style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--theme-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)')}
            >
              <X className="w-5 h-5 text-white" />
            </button>

            {/* Sayaç */}
            <div
              className="absolute top-5 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em] uppercase font-medium px-4 py-1.5"
              style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)' }}
            >
              {lightboxIndex + 1} / {gallery.length}
            </div>

            {/* Önceki */}
            {gallery.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-4 md:left-8 z-10 w-12 h-12 flex items-center justify-center transition-all duration-200"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--theme-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)')}
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
            )}

            {/* Görsel */}
            <AnimatePresence mode="wait">
              <motion.img
                key={lightboxIndex}
                src={gallery[lightboxIndex]}
                alt={`${project.title} - ${lightboxIndex + 1}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="max-w-[90vw] max-h-[85vh] object-contain select-none"
                onClick={(e) => e.stopPropagation()}
              />
            </AnimatePresence>

            {/* Sonraki */}
            {gallery.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-4 md:right-8 z-10 w-12 h-12 flex items-center justify-center transition-all duration-200"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--theme-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)')}
              >
                <ChevronRight className="w-6 h-6 text-white" />
              </button>
            )}

            {/* Thumbnail şerit */}
            {gallery.length > 1 && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 max-w-[90vw] overflow-x-auto">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                    className="shrink-0 w-14 h-10 overflow-hidden transition-all duration-200"
                    style={{
                      outline: i === lightboxIndex ? '2px solid var(--theme-primary)' : '2px solid transparent',
                      opacity: i === lightboxIndex ? 1 : 0.45,
                    }}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
