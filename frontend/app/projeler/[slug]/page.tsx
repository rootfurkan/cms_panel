import { notFound } from 'next/navigation';
import { getSettings, getPortfolio, getProjectBySlug } from '@/lib/api';
import ProjectDetailPage from '@/components/ProjectDetailPage';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getSettings(),
  ]);
  if (!project) return {};
  return {
    title: project.metaTitle || `${project.title} — ${settings.site_name || 'Arkitek'}`,
    description: project.metaDesc || project.description || '',
    openGraph: project.image ? { images: [project.image] } : undefined,
  };
}

export default async function ProjeDetayPage({ params }: Props) {
  const { slug } = await params;
  const [project, settings, allProjects] = await Promise.all([
    getProjectBySlug(slug),
    getSettings(),
    getPortfolio(),
  ]);

  if (!project || !project.isActive) notFound();

  // Aynı kategorideki diğer projeler (mevcut hariç, max 3)
  const related = (allProjects as any[])
    .filter((p) => p.isActive && p.slug !== slug && p.category?.id === project.category?.id)
    .slice(0, 3);

  return <ProjectDetailPage project={project} related={related} settings={settings} />;
}
