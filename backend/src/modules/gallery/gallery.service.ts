import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class GalleryService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.galleryItem.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] });
  }

  async findOne(id: number) {
    const item = await this.prisma.galleryItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Galeri öğesi bulunamadı');
    return item;
  }

  async create(data: { title?: string; filepath: string; alt?: string; category?: string; order?: number }) {
    return this.prisma.galleryItem.create({ data });
  }

  async update(id: number, data: Partial<{ title: string; alt: string; category: string; order: number; isActive: boolean }>) {
    await this.findOne(id);
    return this.prisma.galleryItem.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.galleryItem.delete({ where: { id } });
    return { message: 'Galeri öğesi silindi' };
  }
}