'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, Tag, FolderOpen, User } from 'lucide-react';

interface Category { id: number; name: string; slug: string; }
interface PostTag { id: number; name: string; slug: string; }
interface RecentPost {
  id: number;
  title: string;
  slug: string;
  publishedAt?: string;
  createdAt: string;
  featuredImage?: string;
}

interface Props {
  settings: Record<string, string>;
  posts?: RecentPost[];
  categories?: Category[];
  tags?: PostTag[];
  currentSlug?: string;
}

const WIDGET_DEFS = [
  { id: 'search',       label: 'Arama' },
  { id: 'recent_posts', label: 'Son Yazılar' },
  { id: 'categories',   label: 'Kategoriler' },
  { id: 'tags',         label: 'Etiketler' },
  { id: 'about',        label: 'Hakkında Widget' },
];

type WidgetConfig = { id: string; visible: boolean };

function parseWidgetConfig(raw?: string): WidgetConfig[] {
  let saved: WidgetConfig[] = [];
  try {
    const parsed = JSON.parse(raw || '');
    if (Array.isArray(parsed) && parsed.length > 0) saved = parsed;
  } catch {}
  if (saved.length === 0) return WIDGET_DEFS.map(w => ({ id: w.id, visible: true }));
  const savedIds = new Set(saved.map(w => w.id));
  const missing = WIDGET_DEFS.filter(d => !savedIds.has(d.id)).map(d => ({ id: d.id, visible: true }));
  return [...saved, ...missing];
}

function WidgetTitle({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="h-px w-6" style={{ backgroundColor: '#b8955a', display: 'block' }} />
      <h3
        className="text-xs tracking-[0.25em] uppercase font-medium"
        style={{ color: '#b8955a' }}
      >
        {title}
      </h3>
    </div>
  );
}

function SearchWidget({ title }: { title: string }) {
  const [q, setQ] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) window.location.href = `/blog?q=${encodeURIComponent(q.trim())}`;
  };

  return (
    <div>
      <WidgetTitle title={title} />
      <form onSubmit={handleSearch} className="flex gap-0">
        <input
          type="text"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Yazı ara..."
          className="flex-1 px-4 py-2.5 text-sm border outline-none focus:border-[#b8955a] transition-colors"
          style={{
            backgroundColor: 'transparent',
            borderColor: 'rgba(10,10,10,0.15)',
            color: '#0a0a0a',
          }}
        />
        <button
          type="submit"
          className="px-4 py-2.5 flex items-center justify-center transition-colors"
          style={{ backgroundColor: '#b8955a', color: '#0a0a0a' }}
        >
          <Search className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

function RecentPostsWidget({
  title, posts, count, currentSlug,
}: {
  title: string;
  posts: RecentPost[];
  count: number;
  currentSlug?: string;
}) {
  const shown = posts
    .filter(p => p.slug !== currentSlug)
    .slice(0, count);

  if (shown.length === 0) return null;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });

  return (
    <div>
      <WidgetTitle title={title} />
      <div className="space-y-4">
        {shown.map(post => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="flex gap-3 group">
            {post.featuredImage ? (
              <img
                src={post.featuredImage}
                alt={post.title}
                className="w-16 h-16 object-cover flex-shrink-0"
              />
            ) : (
              <div
                className="w-16 h-16 flex-shrink-0 flex items-center justify-center"
                style={{ backgroundColor: '#e8e0d6' }}
              >
                <div className="w-4 h-4 border rotate-45" style={{ borderColor: 'rgba(184,149,90,0.5)' }} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-medium leading-tight mb-1 line-clamp-2 transition-colors duration-200 group-hover:text-[#b8955a]"
                style={{ color: '#0a0a0a' }}
              >
                {post.title}
              </p>
              <div className="flex items-center gap-1" style={{ color: '#8c7b6b' }}>
                <Calendar className="w-3 h-3" />
                <span className="text-xs">{formatDate(post.publishedAt || post.createdAt)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function CategoriesWidget({ title, categories }: { title: string; categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <div>
      <WidgetTitle title={title} />
      <ul className="space-y-2">
        {categories.map(cat => (
          <li key={cat.id}>
            <Link
              href={`/blog?category=${cat.slug}`}
              className="flex items-center gap-2 text-sm transition-colors duration-200 group"
              style={{ color: '#5a4a3a' }}
            >
              <FolderOpen className="w-3.5 h-3.5 flex-shrink-0 transition-colors group-hover:text-[#b8955a]" style={{ color: 'rgba(184,149,90,0.6)' }} />
              <span className="group-hover:text-[#b8955a] transition-colors">{cat.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TagsWidget({ title, tags }: { title: string; tags: PostTag[] }) {
  if (tags.length === 0) return null;

  return (
    <div>
      <WidgetTitle title={title} />
      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <Link
            key={tag.id}
            href={`/blog?tag=${tag.slug}`}
            className="text-xs tracking-[0.1em] uppercase px-3 py-1.5 border transition-all duration-200 hover:border-[#b8955a] hover:text-[#b8955a]"
            style={{
              borderColor: 'rgba(10,10,10,0.15)',
              color: '#5a4a3a',
            }}
          >
            {tag.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

function AboutWidget({
  title, text, image,
}: {
  title: string;
  text: string;
  image?: string;
}) {
  if (!title && !text && !image) return null;

  return (
    <div>
      <WidgetTitle title={title || 'Hakkımızda'} />
      {image && (
        <img
          src={image}
          alt={title}
          className="w-full object-cover mb-4"
          style={{ maxHeight: '180px' }}
        />
      )}
      {text && (
        <p className="text-sm leading-relaxed font-light" style={{ color: '#5a4a3a', whiteSpace: 'pre-line' }}>
          {text}
        </p>
      )}
    </div>
  );
}

export default function Sidebar({ settings, posts = [], categories = [], tags = [], currentSlug }: Props) {
  const widgetConfig = parseWidgetConfig(settings.sidebar_widgets_config);
  const visibleWidgets = widgetConfig.filter(w => w.visible);

  const count = parseInt(settings.sidebar_recent_posts_count || '5', 10);

  const renderWidget = (id: string) => {
    switch (id) {
      case 'search':
        return (
          <SearchWidget
            key="search"
            title={settings.sidebar_search_title || 'Ara'}
          />
        );
      case 'recent_posts':
        return (
          <RecentPostsWidget
            key="recent_posts"
            title={settings.sidebar_recent_posts_title || 'Son Yazılar'}
            posts={posts}
            count={count}
            currentSlug={currentSlug}
          />
        );
      case 'categories':
        return (
          <CategoriesWidget
            key="categories"
            title={settings.sidebar_categories_title || 'Kategoriler'}
            categories={categories}
          />
        );
      case 'tags':
        return (
          <TagsWidget
            key="tags"
            title={settings.sidebar_tags_title || 'Etiketler'}
            tags={tags}
          />
        );
      case 'about':
        return (
          <AboutWidget
            key="about"
            title={settings.sidebar_about_title || ''}
            text={settings.sidebar_about_text || ''}
            image={settings.sidebar_about_image}
          />
        );
      default:
        return null;
    }
  };

  return (
    <aside className="space-y-10">
      {visibleWidgets.map(w => {
        const el = renderWidget(w.id);
        if (!el) return null;
        return (
          <div
            key={w.id}
            className="p-6 border"
            style={{ borderColor: 'rgba(10,10,10,0.08)', backgroundColor: '#faf8f5' }}
          >
            {el}
          </div>
        );
      })}
    </aside>
  );
}
