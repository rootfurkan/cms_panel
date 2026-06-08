'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Calendar, User, Clock } from 'lucide-react';
import Sidebar from './Sidebar';

interface Category { id: number; name: string; slug: string; }
interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  readingTime?: number;
  publishedAt?: string;
  createdAt: string;
  author?: { id: number; name: string };
  categories: { category: Category }[];
  tags: { tag: { id: number; name: string; slug: string } }[];
}

interface Props {
  posts: Post[];
  settings: Record<string, string>;
  sidebarEnabled?: boolean;
  sidebarSettings?: Record<string, string>;
}

export default function BlogPage({ posts, sidebarEnabled = false, sidebarSettings = {} }: Props) {
  const published = posts.filter((p: any) => p.status === 'PUBLISHED' || p.publishedAt);
  const [activeFilter, setActiveFilter] = useState('Tümü');

  // Tüm kategorileri çıkar
  const allCategories: Category[] = Array.from(
    new Map(
      published.flatMap((p) => p.categories.map((c) => c.category)).map((cat) => [cat.id, cat])
    ).values()
  );
  const filters = ['Tümü', ...allCategories.map((c) => c.name)];

  // Tüm etiketleri çıkar
  const allTags = Array.from(
    new Map(
      published.flatMap((p) => p.tags.map((t) => t.tag)).map((tag) => [tag.id, tag])
    ).values()
  );

  const filtered = activeFilter === 'Tümü'
    ? published
    : published.filter((p) => p.categories.some((c) => c.category.name === activeFilter));

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative py-40 overflow-hidden grid-bg" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-6">
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                Güncel Yazılar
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
              Blog
            </h1>
          </motion.div>
        </div>
      </section>

      {/* ── İçerik ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className={sidebarEnabled ? 'grid lg:grid-cols-[1fr_300px] gap-16 items-start' : ''}>

            {/* Ana içerik */}
            <div>
              {/* Kategori filtresi */}
              {filters.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-wrap gap-3 mb-14"
                >
                  {filters.map((f) => (
                    <button
                      key={f}
                      onClick={() => setActiveFilter(f)}
                      className="text-xs tracking-[0.2em] uppercase px-5 py-2 border transition-all duration-300 font-medium"
                      style={{
                        borderColor: activeFilter === f ? 'var(--theme-primary)' : 'rgba(10,10,10,0.2)',
                        backgroundColor: activeFilter === f ? 'var(--theme-primary)' : 'transparent',
                        color: activeFilter === f ? 'var(--theme-dark)' : 'var(--theme-dark)',
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </motion.div>
              )}

              {/* Yazılar */}
              {filtered.length === 0 ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 text-sm font-light"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Bu kategoride henüz yazı bulunmuyor.
                </motion.p>
              ) : (
                <AnimatePresence mode="popLayout">
                  <motion.div
                    layout
                    className={`grid gap-x-8 gap-y-16 ${
                      sidebarEnabled
                        ? 'grid-cols-1 md:grid-cols-2'
                        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                    }`}
                  >
                    {filtered.map((post, i) => {
                      const firstCat = post.categories[0]?.category;
                      const dateStr = post.publishedAt || post.createdAt;

                      return (
                        <motion.article
                          key={post.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.4, delay: i * 0.05 }}
                          className="group"
                        >
                          <Link href={`/blog/${post.slug}`}>
                            {/* Görsel */}
                            <div className="relative overflow-hidden mb-6" style={{ aspectRatio: '16/10' }}>
                              {post.featuredImage ? (
                                <img
                                  src={post.featuredImage}
                                  alt={post.title}
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              ) : (
                                <div
                                  className="w-full h-full flex items-center justify-center"
                                  style={{ backgroundColor: '#e8e0d6' }}
                                >
                                  <div className="w-10 h-10 border rotate-45" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.4)' }} />
                                </div>
                              )}
                              {firstCat && (
                                <div
                                  className="absolute top-4 left-4 text-xs tracking-[0.2em] uppercase px-3 py-1 font-medium"
                                  style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                                >
                                  {firstCat.name}
                                </div>
                              )}
                              <div
                                className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500"
                                style={{ backgroundColor: 'var(--theme-primary)' }}
                              />
                            </div>

                            {/* Meta */}
                            <div className="flex items-center gap-4 mb-3">
                              {post.author && (
                                <div className="flex items-center gap-1.5 text-xs font-light" style={{ color: 'var(--theme-text-muted)' }}>
                                  <User className="w-3 h-3" />
                                  {post.author.name}
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 text-xs font-light" style={{ color: 'var(--theme-text-muted)' }}>
                                <Calendar className="w-3 h-3" />
                                {formatDate(dateStr)}
                              </div>
                              {post.readingTime && (
                                <div className="flex items-center gap-1.5 text-xs font-light" style={{ color: 'var(--theme-text-muted)' }}>
                                  <Clock className="w-3 h-3" />
                                  {post.readingTime} dk
                                </div>
                              )}
                            </div>

                            {/* Başlık */}
                            <h3
                              className="mb-3 transition-colors duration-300"
                              style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: '1.25rem',
                                lineHeight: 1.3,
                                color: 'var(--theme-dark)',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--theme-primary)')}
                              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--theme-dark)')}
                            >
                              {post.title}
                            </h3>

                            {post.excerpt && (
                              <p className="text-sm leading-relaxed mb-4 font-light" style={{ color: 'var(--theme-text)' }}>
                                {post.excerpt.length > 120 ? post.excerpt.substring(0, 120) + '…' : post.excerpt}
                              </p>
                            )}

                            <div
                              className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium group-hover:gap-4 transition-all duration-300"
                              style={{ color: 'var(--theme-primary)' }}
                            >
                              Devamını Oku <ArrowRight className="w-3 h-3" />
                            </div>
                          </Link>
                        </motion.article>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              )}

              {published.length > 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-center mt-16 text-xs tracking-[0.2em] uppercase font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {filtered.length} / {published.length} yazı gösteriliyor
                </motion.p>
              )}
            </div>

            {/* Sidebar */}
            {sidebarEnabled && (
              <Sidebar
                settings={sidebarSettings}
                posts={published}
                categories={allCategories}
                tags={allTags}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
