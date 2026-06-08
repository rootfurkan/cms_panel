'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryItem {
  id: number;
  filepath: string;
  title?: string;
  alt?: string;
  category?: string;
}

interface Props {
  items: GalleryItem[];
  data?: Record<string, string>;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace('/api', '');

function resolveImg(filepath: string) {
  if (!filepath) return '';
  if (filepath.startsWith('http')) return filepath;
  return `${API_BASE}${filepath}`;
}

export default function GallerySection({ items, data = {} }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!items || items.length === 0) return null;

  const layout = data.gallery_layout || 'grid';
  const categories = ['all', ...Array.from(new Set(items.map(i => i.category).filter(Boolean) as string[]))];
  const filtered = activeCategory === 'all' ? items : items.filter(i => i.category === activeCategory);

  const openLightbox = (idx: number) => setLightboxIndex(idx);
  const closeLightbox = () => setLightboxIndex(null);
  const prevImg = () => setLightboxIndex(i => i !== null ? (i - 1 + filtered.length) % filtered.length : null);
  const nextImg = () => setLightboxIndex(i => i !== null ? (i + 1) % filtered.length : null);

  return (
    <section className="relative py-32 overflow-hidden" style={{ backgroundColor: 'var(--theme-bg-alt)' }}>
      <div className="relative z-10 max-w-7xl mx-auto px-6">

        {/* Başlık */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center justify-center gap-4 mb-5"
          >
            <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
            <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
              {data.gallery_eyebrow || 'Galeri'}
            </span>
            <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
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
            {data.gallery_title || 'Fotoğraf'}{' '}
            <em style={{ color: 'var(--theme-primary)' }}>{data.gallery_subtitle || 'Galerisi'}</em>
          </motion.h2>
        </div>

        {/* Kategori filtreleri */}
        {categories.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="text-xs tracking-[0.2em] uppercase font-medium px-5 py-2.5 border transition-all duration-200"
                style={{
                  borderColor: activeCategory === cat ? 'var(--theme-primary)' : 'rgba(0,0,0,0.15)',
                  backgroundColor: activeCategory === cat ? 'var(--theme-primary)' : 'transparent',
                  color: activeCategory === cat ? 'var(--theme-dark)' : 'rgba(0,0,0,0.5)',
                }}
              >
                {cat === 'all' ? 'Tümü' : cat}
              </button>
            ))}
          </div>
        )}

        {/* Grid layout — eşit yükseklik */}
        {layout === 'grid' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: (i % 8) * 0.04 }}
                className="group relative overflow-hidden cursor-pointer"
                style={{ aspectRatio: '1/1' }}
                onClick={() => openLightbox(i)}
              >
                <img
                  src={resolveImg(item.filepath)}
                  alt={item.alt || ''}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'rgba(0,0,0,0.25)' }}
                />
                <div
                  className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                  style={{ backgroundColor: 'var(--theme-primary)' }}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Masonry layout — doğal boyut */}
        {layout === 'masonry' && (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: (i % 8) * 0.04 }}
                className="group relative overflow-hidden cursor-pointer break-inside-avoid"
                onClick={() => openLightbox(i)}
              >
                <img
                  src={resolveImg(item.filepath)}
                  alt={item.alt || ''}
                  className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105 block"
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'rgba(0,0,0,0.25)' }}
                />
                <div
                  className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                  style={{ backgroundColor: 'var(--theme-primary)' }}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: 'rgba(0,0,0,0.95)' }}
            onClick={closeLightbox}
          >
            {/* Görsel */}
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.2 }}
              className="relative max-w-5xl max-h-[90vh] px-16"
              onClick={e => e.stopPropagation()}
            >
              <img
                src={resolveImg(filtered[lightboxIndex].filepath)}
                alt={filtered[lightboxIndex].alt || ''}
                className="max-w-full max-h-[85vh] object-contain mx-auto block"
              />
            </motion.div>

            {/* Kapat */}
            <button
              onClick={closeLightbox}
              className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center border transition-colors duration-200"
              style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.5)', color: 'var(--theme-primary)', backgroundColor: 'rgba(10,10,10,0.8)' }}
            >
              <X className="w-4 h-4" />
            </button>

            {/* Önceki */}
            {filtered.length > 1 && (
              <button
                onClick={e => { e.stopPropagation(); prevImg(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border transition-colors duration-200"
                style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.5)', color: 'var(--theme-primary)', backgroundColor: 'rgba(10,10,10,0.8)' }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Sonraki */}
            {filtered.length > 1 && (
              <button
                onClick={e => { e.stopPropagation(); nextImg(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center border transition-colors duration-200"
                style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.5)', color: 'var(--theme-primary)', backgroundColor: 'rgba(10,10,10,0.8)' }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Sayaç */}
            <div
              className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs tracking-[0.2em]"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              {lightboxIndex + 1} / {filtered.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
