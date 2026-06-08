import { notFound } from 'next/navigation';
import { getSettings, getPosts, getPostBySlug, getActiveModules, getSidebarSettings } from '@/lib/api';
import BlogDetailPage from '@/components/BlogDetailPage';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSettings(),
  ]);
  if (!post) return {};
  return {
    title: post.seoMeta?.metaTitle || `${post.title} — ${settings.site_name || 'Arkitek'}`,
    description: post.seoMeta?.metaDesc || post.excerpt || '',
    openGraph: {
      images: post.seoMeta?.ogImage
        ? [post.seoMeta.ogImage]
        : post.featuredImage
        ? [post.featuredImage]
        : undefined,
    },
  };
}

export default async function BlogDetayPage({ params }: Props) {
  const { slug } = await params;
  const [post, settings, allPosts, modulesRes, sidebarRes] = await Promise.all([
    getPostBySlug(slug),
    getSettings(),
    getPosts(),
    getActiveModules(),
    getSidebarSettings(),
  ]);

  if (!post || post.status !== 'PUBLISHED') notFound();

  // Aynı kategorideki ilgili yazılar (mevcut hariç, max 3)
  const related = (allPosts as any[])
    .filter(
      (p) =>
        p.status === 'PUBLISHED' &&
        p.slug !== slug &&
        p.categories?.some((c: any) =>
          post.categories?.some((pc: any) => pc.category?.id === c.category?.id)
        )
    )
    .slice(0, 3);

  const sidebarEnabled = modulesRes.includes('sidebar');
  const sidebarSettings = sidebarRes;

  return (
    <BlogDetailPage
      post={post}
      related={related}
      settings={settings}
      allPosts={allPosts as any[]}
      sidebarEnabled={sidebarEnabled}
      sidebarSettings={sidebarSettings}
    />
  );
}
