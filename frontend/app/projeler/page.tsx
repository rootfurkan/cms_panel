import { getSettings, getPortfolio, getPortfolioCategories, getPageBySlug, pageToMap } from '@/lib/api';
import ProjectsPage from '@/components/ProjectsPage';

export async function generateMetadata() {
  const [page, settings] = await Promise.all([
    getPageBySlug('projeler'),
    getSettings(),
  ]);
  const data = pageToMap(page);
  return {
    title: data.title
      ? `${data.title} — ${settings.site_name || 'Arkitek'}`
      : `Projelerimiz — ${settings.site_name || 'Arkitek'}`,
    description: data.subtitle || settings.meta_description || '',
  };
}

export default async function ProjelerPage() {
  const [settingsRes, portfolioRes, categoriesRes, pageRes] = await Promise.allSettled([
    getSettings(),
    getPortfolio(),
    getPortfolioCategories(),
    getPageBySlug('projeler'),
  ]);

  const settings = settingsRes.status === 'fulfilled' ? settingsRes.value : {};
  const portfolio = portfolioRes.status === 'fulfilled' ? portfolioRes.value : [];
  const categories = categoriesRes.status === 'fulfilled' ? categoriesRes.value : [];
  const page = pageRes.status === 'fulfilled' ? pageRes.value : null;
  const pageData = pageToMap(page);

  return (
    <ProjectsPage
      portfolio={portfolio}
      categories={categories}
      pageData={pageData}
      settings={settings}
    />
  );
}
