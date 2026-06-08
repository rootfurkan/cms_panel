import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Admin kullanıcı oluştur
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@admin.com' },
    update: {},
    create: {
      name: 'Süper Admin',
      email: 'admin@admin.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
    },
  });

  console.log('Admin kullanıcı oluşturuldu:', admin.email);

  // Modülleri oluştur
  const modules = [
    { name: 'SEO', slug: 'seo', description: 'Sitemap, robots.txt ve meta tag yönetimi', isActive: true },
    { name: 'Portfolyo', slug: 'portfolio', description: 'Proje ve portfolyo yönetimi', isActive: false },
    { name: 'Hizmetler', slug: 'services', description: 'Hizmet sayfası yönetimi', isActive: false },
    { name: 'Form Builder', slug: 'forms', description: 'İletişim ve özel form oluşturucu', isActive: false },
    { name: 'Galeri', slug: 'gallery', description: 'Fotoğraf galerisi yönetimi', isActive: false },
  ];

  for (const mod of modules) {
    await prisma.module.upsert({
      where: { slug: mod.slug },
      update: {},
      create: mod,
    });
  }

  console.log('Modüller oluşturuldu');

  // Temel ayarları oluştur
  const settings = [
    { key: 'site_name', value: 'CMS Project', group: 'general' },
    { key: 'site_description', value: 'CMS Project Açıklaması', group: 'general' },
    { key: 'site_url', value: 'http://localhost:3000', group: 'general' },
    { key: 'contact_email', value: 'info@example.com', group: 'general' },
    { key: 'maintenance_mode', value: 'false', group: 'general' },
    { key: 'meta_title', value: 'CMS Project', group: 'seo' },
    { key: 'meta_description', value: 'CMS Project Açıklaması', group: 'seo' },
    { key: 'robots_txt', value: 'User-agent: *\nAllow: /', group: 'seo' },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log('Ayarlar oluşturuldu');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());