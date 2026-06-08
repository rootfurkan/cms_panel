import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateServiceDto {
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
  icon?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsInt()
  @IsOptional()
  order?: number;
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
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.service.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] });
  }

  async findOne(id: number) {
    const service = await this.prisma.service.findUnique({ where: { id } });
    if (!service) throw new NotFoundException('Hizmet bulunamadı');
    return service;
  }

  async findBySlug(slug: string) {
    const service = await this.prisma.service.findUnique({ where: { slug } });
    if (!service) throw new NotFoundException('Hizmet bulunamadı');
    return service;
  }

  async create(dto: CreateServiceDto) {
    const slug = dto.slug || slugify(dto.title);

    if (dto.order !== undefined) {
      const existing = await this.prisma.service.findFirst({ where: { order: dto.order } });
      if (existing) {
        throw new BadRequestException(`${dto.order} sırası zaten kullanımda: "${existing.title}"`);
      }
    }

    return this.prisma.service.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        content: dto.content,
        icon: dto.icon,
        image: dto.image,
        isActive: dto.isActive ?? true,
        order: dto.order ?? 0,
      },
    });
  }

  async update(id: number, dto: Partial<CreateServiceDto>) {
    await this.findOne(id);

    if (dto.order !== undefined) {
      const existing = await this.prisma.service.findFirst({
        where: { order: dto.order, id: { not: id } },
      });
      if (existing) {
        throw new BadRequestException(`${dto.order} sırası zaten kullanımda: "${existing.title}"`);
      }
    }

    return this.prisma.service.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.service.delete({ where: { id } });
    return { message: 'Hizmet silindi' };
  }
}