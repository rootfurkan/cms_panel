import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class SeoService {
  constructor(
    private prisma: PrismaService,
    private settingsService: SettingsService,
  ) {}

  async getSettings() {
    return this.settingsService.findByGroup('seo');
  }

  async updateSettings(settings: { key: string; value: string }[]) {
    return this.settingsService.upsertMany(
      settings.map((s) => ({ ...s, group: 'seo' })),
    );
  }

  async generateSitemap(baseUrl: string) {
    const pages = await this.prisma.page.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
    });

    const posts = await this.prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
    });

    const urls = [
      { loc: baseUrl, lastmod: new Date().toISOString() },
      ...pages.map((p) => ({
        loc: `${baseUrl}/${p.slug}`,
        lastmod: p.updatedAt.toISOString(),
      })),
      ...posts.map((p) => ({
        loc: `${baseUrl}/blog/${p.slug}`,
        lastmod: p.updatedAt.toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>`;

    return xml;
  }
}