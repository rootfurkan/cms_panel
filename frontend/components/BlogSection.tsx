'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { useTranslation } from '@/context/TranslationContext';

interface Post {
  id: number; title: string; excerpt?: string; slug: string;
  featuredImage?: string; createdAt: string;
  author?: { name: string }; category?: { name: string };
}
interface Props { posts: Post[]; data?: Record<string, string>; }

const defaultPosts: Post[] = [
  { id:1, title:'Sürdürülebilir Mimarlık: Geleceği Bugünden İnşa Etmek', excerpt:'Çevre dostu malzemeler ve enerji verimli tasarım yaklaşımlarıyla geleceğin yapılarını nasıl şekillendiriyoruz?', slug:'surdurulebilir-mimarlik', createdAt:'2024-03-01', category:{name:'Mimarlık'}, author:{name:'Ahmet Yılmaz'} },
  { id:2, title:'Minimal Tasarımın Gücü: Az Çoktur', excerpt:'Minimalist yaklaşımın mimari ve iç mekân tasarımında yarattığı dönüşüm üzerine bir değerlendirme.', slug:'minimal-tasarim', createdAt:'2024-02-15', category:{name:'Tasarım'}, author:{name:'Zeynep Kaya'} },
  { id:3, title:'Tarihi Yapıların Restorasyonunda Modern Teknikler', excerpt:'Geçmişin mirasını korurken modern kullanım gereksinimlerini karşılamanın yolları.', slug:'restorasyon-teknikleri', createdAt:'2024-02-01', category:{name:'Restorasyon'}, author:{name:'Mehmet Demir'} },
];

export default function BlogSection({ posts, data = {} }: Props) {
  const { lang } = useTranslation();
  const t = (tr: string, en: string) => lang === 'en' ? en : tr;
  const dateLocale = lang === 'en' ? 'en-US' : 'tr-TR';

  const active = posts?.length > 0 ? posts.slice(0, 3) : defaultPosts;

  return (
    <section className="relative py-32 overflow-hidden" style={{ backgroundColor: 'var(--theme-dark)' }}>
      <div className="grid-bg-dark absolute inset-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 mb-5"
            >
              <span className="h-px w-10" style={{ backgroundColor: 'var(--theme-primary)', display: 'block' }} />
              <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: 'var(--theme-primary)' }}>
                {data.blog_eyebrow || t('Güncel Yazılar', 'Latest Articles')}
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
              {data.blog_title || 'Blog'} &<br /><em style={{ color: 'var(--theme-primary)' }}>{data.blog_subtitle || t('Haberler', 'News')}</em>
            </motion.h2>
          </div>
          <Link href="/blog" className="group flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--theme-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
          >
            {t('Tüm Yazılar', 'All Posts')} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {active.map((post, i) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="group"
            >
              <Link href={`/blog/${post.slug}`}>
                <div className="relative overflow-hidden mb-6" style={{ aspectRatio: '16/10' }}>
                  {post.featuredImage ? (
                    <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: '#1c1c24' }}>
                      <div className="w-10 h-10 border rotate-45" style={{ borderColor: 'rgba(var(--theme-primary-rgb),0.3)' }} />
                    </div>
                  )}
                  {post.category && (
                    <div className="absolute top-4 left-4 text-xs tracking-[0.2em] uppercase px-3 py-1 font-medium" style={{ backgroundColor: 'var(--theme-primary)', color: 'var(--theme-dark)' }}>
                      {post.category.name}
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500" style={{ backgroundColor: 'var(--theme-primary)' }} />
                </div>

                <div className="flex items-center gap-4 mb-3">
                  {post.author && (
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      <User className="w-3 h-3" /> {post.author.name}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    <Calendar className="w-3 h-3" />
                    {new Date(post.createdAt).toLocaleDateString(dateLocale, { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>

                <h3
                  className="mb-3 transition-colors duration-300"
                  style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', lineHeight: 1.3, color: 'white' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--theme-primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'white'}
                >
                  {post.title}
                </h3>

                {post.excerpt && (
                  <p className="text-sm leading-relaxed mb-4 font-light" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    {post.excerpt.length > 110 ? post.excerpt.substring(0, 110) + '...' : post.excerpt}
                  </p>
                )}

                <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-medium group-hover:gap-4 transition-all duration-300" style={{ color: 'var(--theme-primary)' }}>
                  {t('Devamını Oku', 'Read More')} <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
