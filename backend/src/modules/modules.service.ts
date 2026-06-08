import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ModulesService implements OnApplicationBootstrap {
  constructor(private prisma: PrismaService) {}

  async onApplicationBootstrap() {
    await this.seedModules();
  }

  async findAll() {
    return this.prisma.module.findMany({ orderBy: { name: 'asc' } });
  }

  async findActive() {
    return this.prisma.module.findMany({
      where: { isActive: true },
      select: { slug: true },
    });
  }

  async toggle(slug: string, isActive: boolean) {
    return this.prisma.module.update({
      where: { slug },
      data: { isActive },
    });
  }

  async seedModules() {
    const modules = [
      { name: 'SEO', slug: 'seo', description: 'Sitemap, robots.txt ve meta tag yönetimi', isActive: true },
      { name: 'Portfolyo', slug: 'portfolio', description: 'Proje ve portfolyo yönetimi', isActive: false },
      { name: 'Hizmetler', slug: 'services', description: 'Hizmet sayfası yönetimi', isActive: false },
      { name: 'Form Builder', slug: 'forms', description: 'İletişim ve özel form oluşturucu', isActive: false },
      { name: 'Galeri', slug: 'gallery', description: 'Fotoğraf galerisi yönetimi', isActive: false },
      { name: 'Referanslar', slug: 'references', description: 'Müşteri ve iş ortağı logoları carousel', isActive: false },
      { name: 'Çeviri', slug: 'translation', description: 'TR/EN dil değiştirici (menüye ekler)', isActive: false },
      { name: 'Sidebar', slug: 'sidebar', description: 'Blog ve içerik sayfalarında yan panel widget sistemi', isActive: false },
    ];

    for (const mod of modules) {
      await this.prisma.module.upsert({
        where: { slug: mod.slug },
        update: {},
        create: mod,
      });
    }

    return { message: 'Modüller yüklendi' };
  }
}