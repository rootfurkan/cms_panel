import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class PagesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.page.findMany({
      include: {
        author: { select: { id: true, name: true } },
        sections: true,
        seoMeta: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const page = await this.prisma.page.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        sections: true,
        seoMeta: true,
      },
    });
    if (!page) throw new NotFoundException('Sayfa bulunamadı');
    return page;
  }

  async findBySlug(slug: string) {
    const page = await this.prisma.page.findUnique({
      where: { slug },
      include: { sections: true, seoMeta: true },
    });
    if (!page) throw new NotFoundException('Sayfa bulunamadı');
    return page;
  }

  async create(dto: CreatePageDto, authorId: number) {
    const slug = dto.slug || slugify(dto.title);

    const page = await this.prisma.page.create({
      data: {
        title: dto.title,
        slug,
        status: dto.status,
        authorId,
        sections: dto.sections
          ? {
              create: Object.entries(dto.sections).map(([key, value]) => ({
                key,
                value,
              })),
            }
          : undefined,
        seoMeta: dto.seoMeta
          ? { create: dto.seoMeta }
          : undefined,
      },
      include: { sections: true, seoMeta: true },
    });

    return page;
  }
async upsertBySlug(slug: string, dto: UpdatePageDto, authorId: number) {
  const existing = await this.prisma.page.findUnique({ where: { slug } });
  if (existing) {
    return this.update(existing.id, dto);
  }
  return this.create({ ...dto, title: dto.title || slug } as CreatePageDto, authorId);
}

  async update(id: number, dto: UpdatePageDto) {
    await this.findOne(id);

    const data: any = {};
    if (dto.title) data.title = dto.title;
    if (dto.slug) data.slug = dto.slug;
    if (dto.status) data.status = dto.status;

    if (dto.sections) {
      await this.prisma.pageSection.deleteMany({ where: { pageId: id } });
      data.sections = {
        create: Object.entries(dto.sections).map(([key, value]) => ({
          key,
          value,
        })),
      };
    }

    if (dto.seoMeta) {
      await this.prisma.seoMeta.upsert({
        where: { pageId: id },
        update: dto.seoMeta,
        create: { ...dto.seoMeta, pageId: id },
      });
    }

    return this.prisma.page.update({
      where: { id },
      data,
      include: { sections: true, seoMeta: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.page.delete({ where: { id } });
    return { message: 'Sayfa silindi' };
  }
}