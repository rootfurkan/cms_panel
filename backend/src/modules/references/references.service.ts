import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReferencesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.reference.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findActive() {
    return this.prisma.reference.findMany({
      where: { isActive: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: number) {
    const ref = await this.prisma.reference.findUnique({ where: { id } });
    if (!ref) throw new NotFoundException('Referans bulunamadı');
    return ref;
  }

  async create(data: { name?: string; logo: string; url?: string; order?: number }) {
    return this.prisma.reference.create({ data: { ...data, name: data.name || '' } });
  }

  async update(id: number, data: Partial<{ name: string; logo: string; url: string; order: number; isActive: boolean }>) {
    await this.findOne(id);
    return this.prisma.reference.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.reference.delete({ where: { id } });
    return { message: 'Referans silindi' };
  }
}
