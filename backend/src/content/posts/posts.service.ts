import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  private async publishDueScheduledPosts() {
    const now = new Date();
    await this.prisma.post.updateMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: { lte: now },
      },
      data: {
        status: 'PUBLISHED',
        publishedAt: now,
        scheduledAt: null,
      },
    });
  }

  async findAll(categoryId?: number, status?: string) {
    // Fallback: cron calismasa bile zamani gelen planli yazilar yayinlansin.
    await this.publishDueScheduledPosts();

    return this.prisma.post.findMany({
      where: {
        ...(status && { status: status as any }),
        ...(categoryId && {
          categories: { some: { categoryId } },
        }),
      },
      include: {
        author: { select: { id: true, name: true } },
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
        seoMeta: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    await this.publishDueScheduledPosts();

    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
        seoMeta: true,
      },
    });
    if (!post) throw new NotFoundException('Yazı bulunamadı');
    return post;
  }

  async findBySlug(slug: string) {
    await this.publishDueScheduledPosts();

    const post = await this.prisma.post.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, name: true } },
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
        seoMeta: true,
      },
    });
    if (!post) throw new NotFoundException('Yazı bulunamadı');
    return post;
  }

async create(dto: CreatePostDto, authorId: number) {
  const slug = dto.slug || slugify(dto.title);
  const readingTime = calculateReadingTime(dto.content);

  const tagConnections = dto.tags
    ? await Promise.all(
        dto.tags.map(async (name) => {
          const tagSlug = slugify(name);
          const tag = await this.prisma.tag.upsert({
            where: { slug: tagSlug },
            update: {},
            create: { name, slug: tagSlug },
          });
          return { tagId: tag.id };
        }),
      )
    : [];

  let status = dto.status;
  let scheduledAt = dto.scheduledAt ? new Date(dto.scheduledAt) : null;
  let publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : null;

  if (dto.scheduledAt && status === 'SCHEDULED') {
    const scheduleDate = new Date(dto.scheduledAt);
    if (scheduleDate <= new Date()) {
      status = 'PUBLISHED';
      publishedAt = scheduleDate;
      scheduledAt = null;
    }
  }

  return this.prisma.post.create({
    data: {
      title: dto.title,
      slug,
      content: dto.content,
      excerpt: dto.excerpt,
      featuredImage: dto.featuredImage,
      status: status as any,
      readingTime,
      authorId,
      publishedAt,
      scheduledAt,
      categories: dto.categoryIds
        ? { create: dto.categoryIds.map((id) => ({ categoryId: id })) }
        : undefined,
      tags: tagConnections.length
        ? { create: tagConnections }
        : undefined,
      seoMeta: dto.seoMeta ? { create: dto.seoMeta } : undefined,
    },
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
      seoMeta: true,
    },
  });
}

async update(id: number, dto: UpdatePostDto) {
  await this.findOne(id);

  const data: any = {};
  if (dto.title) data.title = dto.title;
  if (dto.slug) data.slug = dto.slug;
  if (dto.content) {
    data.content = dto.content;
    data.readingTime = calculateReadingTime(dto.content);
  }
  if (dto.excerpt !== undefined) data.excerpt = dto.excerpt;
  if (dto.featuredImage !== undefined) data.featuredImage = dto.featuredImage;
  if (dto.publishedAt) data.publishedAt = new Date(dto.publishedAt);

  if (dto.status) {
    data.status = dto.status;
    if (dto.status === 'PUBLISHED' && !data.publishedAt) {
      data.publishedAt = new Date();
    }
  }

  if (dto.scheduledAt !== undefined) {
    if (dto.scheduledAt) {
      const scheduleDate = new Date(dto.scheduledAt);
      if (scheduleDate <= new Date()) {
        data.status = 'PUBLISHED';
        data.publishedAt = scheduleDate;
        data.scheduledAt = null;
      } else {
        data.scheduledAt = scheduleDate;
        data.status = 'SCHEDULED';
      }
    } else {
      data.scheduledAt = null;
    }
  }

  if (dto.categoryIds) {
    await this.prisma.categoriesOnPosts.deleteMany({ where: { postId: id } });
    data.categories = {
      create: dto.categoryIds.map((categoryId) => ({ categoryId })),
    };
  }

  if (dto.tags) {
    await this.prisma.tagsOnPosts.deleteMany({ where: { postId: id } });
    const tagConnections = await Promise.all(
      dto.tags.map(async (name) => {
        const tagSlug = slugify(name);
        const tag = await this.prisma.tag.upsert({
          where: { slug: tagSlug },
          update: {},
          create: { name, slug: tagSlug },
        });
        return { tagId: tag.id };
      }),
    );
    data.tags = { create: tagConnections };
  }

  if (dto.seoMeta) {
    await this.prisma.seoMeta.upsert({
      where: { postId: id },
      update: dto.seoMeta,
      create: { ...dto.seoMeta, postId: id },
    });
  }

  return this.prisma.post.update({
    where: { id },
    data,
    include: {
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
      seoMeta: true,
    },
  });
}

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.post.delete({ where: { id } });
    return { message: 'Yazı silindi' };
  }
}
