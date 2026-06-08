import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MessageStatus } from '@prisma/client';

export class CreateMessageDto {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  body: string;
}

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async findAll(status?: MessageStatus) {
    return this.prisma.message.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const message = await this.prisma.message.findUnique({ where: { id } });
    if (!message) throw new NotFoundException('Mesaj bulunamadı');
    if (message.status === MessageStatus.NEW) {
      await this.prisma.message.update({
        where: { id },
        data: { status: MessageStatus.READ },
      });
    }
    return message;
  }

  async create(dto: CreateMessageDto) {
    return this.prisma.message.create({ data: dto });
  }

  async updateStatus(id: number, status: MessageStatus) {
    await this.findOne(id);
    return this.prisma.message.update({ where: { id }, data: { status } });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.message.delete({ where: { id } });
    return { message: 'Mesaj silindi' };
  }

  async removeMany(ids: number[]) {
    await this.prisma.message.deleteMany({ where: { id: { in: ids } } });
    return { message: 'Mesajlar silindi' };
  }

  async getUnreadCount() {
    return this.prisma.message.count({ where: { status: MessageStatus.NEW } });
  }
}