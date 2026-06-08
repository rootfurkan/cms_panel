import { getSettings, getPosts, getActiveModules, getSidebarSettings } from '@/lib/api';
import BlogPage from '@/components/BlogPage';

export async function generateMetadata() {
  const settings = await getSettings();
  return {
    title: `Blog — ${settings.site_name || 'Arkitek'}`,
    description: settings.meta_description || '',
  };
}

export default async function BlogListPage() {
  const [settingsRes, postsRes, modulesRes, sidebarRes] = await Promise.allSettled([
    getSettings(),
    getPosts(),
    getActiveModules(),
    getSidebarSettings(),
  ]);

  const settings = settingsRes.status === 'fulfilled' ? settingsRes.value : {};
  const posts = postsRes.status === 'fulfilled' ? postsRes.value : [];
  const activeModules = modulesRes.status === 'fulfilled' ? modulesRes.value : [];
  const sidebarSettings = sidebarRes.status === 'fulfilled' ? sidebarRes.value : {};

  return (
    <BlogPage
      posts={posts}
      settings={settings}
      sidebarEnabled={activeModules.includes('sidebar')}
      sidebarSettings={sidebarSettings}
    />
  );
}
