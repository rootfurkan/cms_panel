import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IsString, IsOptional, IsBoolean, IsInt, IsDateString } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsString()
  @IsOptional()
  gallery?: string;

  @IsInt()
  @IsOptional()
  categoryId?: number;

  @IsString()
  @IsOptional()
  client?: string;

  @IsDateString()
  @IsOptional()
  date?: Date;

  @IsString()
  @IsOptional()
  url?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsInt()
  @IsOptional()
  order?: number;

  @IsString()
  @IsOptional()
  metaTitle?: string;

  @IsString()
  @IsOptional()
  metaDesc?: string;
}


export class CreateProjectCategoryDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  slug?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class PortfolioService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.project.findMany({
      include: { category: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!project) throw new NotFoundException('Proje bulunamadı');
    return project;
  }

  async findBySlug(slug: string) {
    const project = await this.prisma.project.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!project) throw new NotFoundException('Proje bulunamadı');
    return project;
  }

  async create(dto: CreateProjectDto) {
    const slug = dto.slug || slugify(dto.title);
    const { categoryId, ...rest } = dto;
    return this.prisma.project.create({
      data: {
        ...rest,
        slug,
        ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
      },
      include: { category: true },
    });
  }

  async update(id: number, dto: Partial<CreateProjectDto>) {
    await this.findOne(id);
    const { categoryId, ...rest } = dto;
    return this.prisma.project.update({
      where: { id },
      data: {
        ...rest,
        ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
      },
      include: { category: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.project.delete({ where: { id } });
    return { message: 'Proje silindi' };
  }

  // Kategoriler
async findAllCategories() {
  return this.prisma.projectCategory.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { projects: true } } },
  });
}

  async createCategory(dto: CreateProjectCategoryDto) {
    const slug = dto.slug || slugify(dto.name);
    return this.prisma.projectCategory.create({ data: { ...dto, slug } });
  }

  async updateCategory(id: number, dto: Partial<CreateProjectCategoryDto>) {
    return this.prisma.projectCategory.update({ where: { id }, data: dto });
  }

  async removeCategory(id: number) {
    await this.prisma.projectCategory.delete({ where: { id } });
    return { message: 'Kategori silindi' };
  }
}