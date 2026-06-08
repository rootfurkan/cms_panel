'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Calendar, User, Clock, Tag } from 'lucide-react';
import ShortcodeContent from '@/components/ShortcodeContent';
import Sidebar from './Sidebar';

interface Category { id: number; name: string; slug: string; }
interface PostTag { id: number; name: string; slug: string; }
interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  featuredImage?: string;
  readingTime?: number;
  publishedAt?: string;
  createdAt: string;
  author?: { id: number; name: string };
  categories: { category: Category }[];
  tags: { tag: PostTag }[];
}

interface Props {
  post: Post;
  related: Post[];
  settings: Record<string, string>;
  allPosts?: Post[];
  sidebarEnabled?: boolean;
  sidebarSettings?: Record<string, string>;
}

export default function BlogDetailPage({ post, related, allPosts = [], sidebarEnabled = false, sidebarSettings = {} }: Props) {
  const dateStr = post.publishedAt || post.createdAt;
  const formattedDate = new Date(dateStr).toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
  const categories = post.categories.map((c) => c.category);
  const tags = post.tags.map((t) => t.tag);

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative h-[60vh] min-h-120 overflow-hidden" style={{ backgroundColor: 'var(--theme-dark)' }}>
        {post.featuredImage && (
          <img
            src={post.featuredImage}
            alt={post.title}
            className="w-full h-full object-cover opacity-55"
          />
        )}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, rgba(10,10,10,0.96) 0%, rgba(10,10,10,0.4) 60%, transparent 100%)' }}
        />

        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-6 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium mb-6"
              style={{ color: 'var(--theme-primary)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tüm Yazılar
            </Link>

            {/* Kategori badge'leri */}
            {categories.length > 0 && (
              <div className="flex gap-2 mb-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="inline-block text-xs tracking-[0.2em] uppercase px-3 py-1 font-medium"
                    style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                  >
                    {cat.name}
                  </div>
                ))}
              </div>
            )}

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2rem, 5vw, 4rem)',
                lineHeight: 1.1,
                color: 'white',
                maxWidth: '800px',
              }}
            >
              {post.title}
            </h1>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-5 mt-5">
              {post.author && (
                <div className="flex items-center gap-2 text-xs font-light" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  <User className="w-3.5 h-3.5" />
                  {post.author.name}
                </div>
              )}
              <div className="flex items-center gap-2 text-xs font-light" style={{ color: 'rgba(255,255,255,0.55)' }}>
                <Calendar className="w-3.5 h-3.5" />
                {formattedDate}
              </div>
              {post.readingTime && (
                <div className="flex items-center gap-2 text-xs font-light" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  <Clock className="w-3.5 h-3.5" />
                  {post.readingTime} dakika okuma
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── İçerik ── */}
      <section className="py-20" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

            {/* Sol: içerik (her zaman 2/3) */}
            <div className="lg:col-span-2">
              {post.excerpt && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-xl font-light leading-relaxed mb-10 pb-10 border-b"
                  style={{ color: '#3a2c1e', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                >
                  {post.excerpt}
                </motion.p>
              )}

              {post.content && (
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
                  <ShortcodeContent content={post.content} />
                </motion.div>
              )}

              {/* Etiketler */}
              {tags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  className="flex flex-wrap gap-2 mt-12 pt-10 border-t"
                  style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                >
                  <Tag className="w-4 h-4 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                  {tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="text-xs tracking-[0.15em] uppercase px-3 py-1 font-medium border"
                      style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)', color: 'var(--theme-text)' }}
                    >
                      {tag.name}
                    </span>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Sağ: sidebar veya yazı bilgileri */}
            {sidebarEnabled ? (
              <Sidebar
                settings={sidebarSettings}
                posts={allPosts}
                categories={categories}
                tags={tags}
                currentSlug={post.slug}
              />
            ) : (
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-6"
              >
                <div className="border p-8 space-y-6 sticky top-28" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.25)' }}>
                  <h3
                    className="text-xs tracking-[0.3em] uppercase font-medium pb-4 border-b"
                    style={{ color: 'var(--theme-primary)', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                  >
                    Yazı Bilgileri
                  </h3>

                  {post.author && (
                    <div className="flex gap-3">
                      <User className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>Yazar</p>
                        <p className="text-sm font-light" style={{ color: '#2a1f14' }}>{post.author.name}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Calendar className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>Tarih</p>
                      <p className="text-sm font-light" style={{ color: '#2a1f14' }}>{formattedDate}</p>
                    </div>
                  </div>

                  {post.readingTime && (
                    <div className="flex gap-3">
                      <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>Okuma Süresi</p>
                        <p className="text-sm font-light" style={{ color: '#2a1f14' }}>{post.readingTime} dakika</p>
                      </div>
                    </div>
                  )}

                  {categories.length > 0 && (
                    <div className="flex gap-3">
                      <Tag className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--theme-primary)' }} />
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>Kategoriler</p>
                        <div className="flex flex-wrap gap-1.5">
                          {categories.map((cat) => (
                            <span
                              key={cat.id}
                              className="text-xs px-2 py-0.5 font-medium"
                              style={{ backgroundColor: 'rgba(var(--theme-primary-rgb),0.12)', color: 'var(--theme-primary)' }}
                            >
                              {cat.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <Link
                    href="/blog"
                    className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium pt-4 border-t"
                    style={{ color: 'var(--theme-primary)', borderColor: 'rgba(var(--theme-primary-rgb),0.2)' }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Tüm Yazılar
                  </Link>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ── İlgili Yazılar ── */}
      {related.length > 0 && (
        <section className="py-20" style={{ backgroundColor: 'var(--theme-dark)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
                <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                  İlgili Yazılar
                </span>
              </div>
              <Link
                href="/blog"
                className="group flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium transition-colors duration-300"
                style={{ color: 'rgba(255,255,255,0.4)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--theme-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
              >
                Tüm Yazılar
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {related.map((p, i) => {
                const firstCat = p.categories[0]?.category;
                const relDate = p.publishedAt || p.createdAt;
                return (
                  <motion.article
                    key={p.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="group"
                  >
                    <Link href={`/blog/${p.slug}`}>
                      <div className="relative overflow-hidden mb-5" style={{ aspectRatio: '16/10' }}>
                        {p.featuredImage ? (
                          <img
                            src={p.featuredImage}
                            alt={p.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: '#1c1c24' }}>
                            <div className="w-8 h-8 border rotate-45" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)' }} />
                          </div>
                        )}
                        {firstCat && (
                          <div
                            className="absolute top-3 left-3 text-xs tracking-[0.2em] uppercase px-2.5 py-1 font-medium"
                            style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}
                          >
                            {firstCat.name}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mb-2 text-xs font-light" style={{ color: 'rgba(255,255,255,0.35)' }}>
                        <Calendar className="w-3 h-3" />
                        {new Date(relDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        {p.readingTime && (
                          <>
                            <span>·</span>
                            <Clock className="w-3 h-3" />
                            {p.readingTime} dk
                          </>
                        )}
                      </div>
                      <h4
                        className="transition-colors duration-300"
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.1rem',
                          lineHeight: 1.3,
                          color: 'white',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--theme-primary)')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = 'white')}
                      >
                        {p.title}
                      </h4>
                    </Link>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
