import { getSettings, getServices, getPortfolio, getPosts, getPageBySlug, pageToMap, getPortfolioCategories, getReferences, getGalleryItems, getActiveModules } from '@/lib/api';
import TranslatedPageContent from '@/components/TranslatedPageContent';

export default async function HomePage() {
  const [settingsRes, servicesRes, portfolioRes, postsRes, pageRes, catsRes, refsRes, galleryRes, modulesRes] = await Promise.allSettled([
    getSettings(),
    getServices(),
    getPortfolio(),
    getPosts(),
    getPageBySlug('anasayfa'),
    getPortfolioCategories(),
    getReferences(),
    getGalleryItems(),
    getActiveModules(),
  ]);

  const settings    = settingsRes.status  === 'fulfilled' ? settingsRes.value  : {};
  const services    = servicesRes.status  === 'fulfilled' ? servicesRes.value  : [];
  const portfolio   = portfolioRes.status === 'fulfilled' ? portfolioRes.value : [];
  const posts       = postsRes.status     === 'fulfilled' ? postsRes.value     : [];
  const page        = pageRes.status      === 'fulfilled' ? pageRes.value      : null;
  const categories  = catsRes.status      === 'fulfilled' ? catsRes.value      : [];
  const references  = refsRes.status      === 'fulfilled' ? refsRes.value      : [];
  const gallery     = galleryRes.status   === 'fulfilled' ? galleryRes.value   : [];
  const activeModules = modulesRes.status === 'fulfilled' ? modulesRes.value   : [];
  const pageData = pageToMap(page);

  return (
    <main>
      <TranslatedPageContent
        pageData={pageData}
        settings={settings}
        services={services}
        portfolio={portfolio}
        categories={categories}
        posts={posts}
        references={references}
        gallery={gallery}
        activeModules={activeModules}
      />
    </main>
  );
}
