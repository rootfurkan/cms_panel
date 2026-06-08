import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IsString, IsOptional, IsInt, IsNumber } from 'class-validator';

export class CreateMenuDto {
  @IsString()
  name: string;

  @IsString()
  location: string;
}

export class CreateMenuItemDto {
  label: string;
  url: string;
  target?: string;
  order?: number;
  parentId?: string | null;
}

@Injectable()
export class MenusService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.menu.findMany({
      include: { items: { orderBy: { order: 'asc' } } },
    });
  }

  async findByLocation(location: string) {
    return this.prisma.menu.findUnique({
      where: { location },
      include: {
        items: {
          where: { parentId: null },
          orderBy: { order: 'asc' },
          include: {
            children: { orderBy: { order: 'asc' } },
          },
        },
      },
    });
  }

  async createMenu(dto: CreateMenuDto) {
    return this.prisma.menu.create({ data: dto });
  }

  async updateMenuItems(menuId: number, items: CreateMenuItemDto[]) {
    await this.prisma.menuItem.deleteMany({ where: { menuId } });

    // İlk geçiş: tüm öğeleri parentId olmadan oluştur
    const idMap: Record<string, number> = {};
    for (const item of items) {
      const created = await this.prisma.menuItem.create({
        data: {
          menuId,
          label: item.label,
          url: item.url,
          target: item.target || '_self',
          order: item.order || 0,
          parentId: null,
        },
      });
      // frontend'den gelen geçici id'yi db id ile eşleştir
      const tempId = (item as any).tempId;
      if (tempId) idMap[tempId] = created.id;
    }

    // İkinci geçiş: parentId'leri güncelle
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.parentId && idMap[item.parentId]) {
        const dbItems = await this.prisma.menuItem.findMany({
          where: { menuId },
          orderBy: { order: 'asc' },
        });
        if (dbItems[i]) {
          await this.prisma.menuItem.update({
            where: { id: dbItems[i].id },
            data: { parentId: idMap[item.parentId] },
          });
        }
      }
    }

    return this.prisma.menu.findUnique({
      where: { id: menuId },
      include: { items: { orderBy: { order: 'asc' } } },
    });
  }

  async removeMenu(id: number) {
    await this.prisma.menu.delete({ where: { id } });
    return { message: 'Menü silindi' };
  }
}