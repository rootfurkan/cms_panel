const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const mod = await prisma.module.create({
    data: {
      name: 'Mail Yönetimi',
      slug: 'mail',
      description: 'Toplu mail gönderimi, şablon yönetimi ve gönderim geçmişi.',
      version: '1.0.0',
      isActive: false,
    }
  });
  console.log('Modül eklendi:', mod.id);
}

main().catch(console.error).finally(() => prisma.$disconnect());