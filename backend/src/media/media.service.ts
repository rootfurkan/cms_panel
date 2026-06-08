import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class MediaService {
  constructor(private prisma: PrismaService) {}

  async findAll(type?: string) {
    return this.prisma.media.findMany({
      where: type ? { mimetype: { contains: type } } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('Medya bulunamadı');
    return media;
  }

  async create(file: Express.Multer.File) {
    return this.prisma.media.create({
      data: {
        filename: file.originalname,
        filepath: `/uploads/${file.filename}`,
        mimetype: file.mimetype,
        size: file.size,
      },
    });
  }

  async update(id: number, body: { alt?: string; description?: string; title?: string }) {
    await this.findOne(id);
    return this.prisma.media.update({
      where: { id },
      data: {
        ...(body.alt !== undefined && { alt: body.alt }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
      },
    });
  }

  async remove(id: number) {
    const media = await this.findOne(id);
    const filePath = path.join(process.cwd(), 'public', media.filepath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    await this.prisma.media.delete({ where: { id } });
    return { message: 'Medya silindi' };
  }
}