'use client';

import { Fragment, useEffect, useState } from 'react';
import { useTranslation } from '@/context/TranslationContext';
import Hero from '@/components/Hero';
import StatsSection from '@/components/StatsSection';
import AboutSection from '@/components/AboutSection';
import ServicesSection from '@/components/ServicesSection';
import PortfolioSection from '@/components/PortfolioSection';
import BlogSection from '@/components/BlogSection';
import ReferencesSection from '@/components/ReferencesSection';
import ContactSection from '@/components/ContactSection';
import CtaSection from '@/components/CtaSection';
import GallerySection from '@/components/GallerySection';
import { parseSectionsConfig } from '@/lib/sections';

interface Props {
  pageData: Record<string, string>;
  settings: Record<string, string>;
  services: any[];
  portfolio: any[];
  categories: any[];
  posts: any[];
  references: any[];
  gallery: any[];
  activeModules: string[];
}

async function translateArray<T extends Record<string, any>>(
  items: T[],
  fields: (keyof T)[],
  translate: (text: string) => Promise<string>
): Promise<T[]> {
  return Promise.all(
    items.map(async (item) => {
      const updated = { ...item };
      for (const field of fields) {
        if (item[field] && typeof item[field] === 'string') {
          (updated as any)[field] = await translate(item[field] as string);
        }
      }
      const anyItem = item as any;
      if (anyItem.category?.name) {
        (updated as any).category = { ...anyItem.category, name: await translate(anyItem.category.name) };
      }
      return updated;
    })
  );
}

export default function TranslatedPageContent({
  pageData, settings, services, portfolio, categories, posts, references, gallery, activeModules,
}: Props) {
  const { lang, translate, translateRecord } = useTranslation();

  const [tPageData, setTPageData] = useState(pageData);
  const [tServices, setTServices] = useState(services);
  const [tPortfolio, setTPortfolio] = useState(portfolio);
  const [tCategories, setTCategories] = useState(categories);
  const [tPosts, setTPosts] = useState(posts);

  useEffect(() => {
    if (lang === 'tr') {
      setTPageData(pageData);
      setTServices(services);
      setTPortfolio(portfolio);
      setTCategories(categories);
      setTPosts(posts);
      return;
    }

    Promise.all([
      translateRecord(pageData),
      translateArray(services, ['title', 'description'], translate),
      translateArray(portfolio, ['title', 'description', 'location'], translate),
      Promise.all(categories.map(async (c) => ({ ...c, name: c.name ? await translate(c.name) : c.name }))),
      translateArray(posts, ['title', 'excerpt'], translate),
    ]).then(([tp, ts, tport, tcats, tpo]) => {
      setTPageData(tp);
      setTServices(ts);
      setTPortfolio(tport);
      setTCategories(tcats);
      setTPosts(tpo);
    });
  }, [lang, pageData, services, portfolio, categories, posts]);

  const sectionConfig = parseSectionsConfig(tPageData.sections_config);

  const renderSection = (id: string) => {
    switch (id) {
      case 'hero':       return <Hero data={tPageData} settings={settings} />;
      case 'stats':      return <StatsSection data={tPageData} />;
      case 'about':      return <AboutSection data={tPageData} settings={settings} />;
      case 'services':   return <ServicesSection services={tServices} data={tPageData} />;
      case 'portfolio':  return <PortfolioSection portfolio={tPortfolio} categories={tCategories} data={tPageData} />;
      case 'blog':       return <BlogSection posts={tPosts} data={tPageData} />;
      case 'cta':        return <CtaSection data={tPageData} />;
      case 'gallery':    return activeModules.includes('gallery')
        ? <GallerySection items={gallery} data={tPageData} />
        : null;
      case 'references': return Array.isArray(references) && references.length > 0
        ? <ReferencesSection references={references} settings={settings} data={tPageData} />
        : null;
      case 'contact':    return <ContactSection settings={settings} data={tPageData} />;
      default:           return null;
    }
  };

  return (
    <>
      {sectionConfig
        .filter(s => s.visible)
        .map(s => {
          const el = renderSection(s.id);
          return el ? <Fragment key={s.id}>{el}</Fragment> : null;
        })}
    </>
  );
}
