import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        isActive: true,
        createdAt: true,
      },
    });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    return user;
  }

  async create(dto: CreateUserDto, requesterRole: string) {
    if (requesterRole !== 'SUPER_ADMIN' && dto.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Süper Admin oluşturamazsınız');
    }

    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (exists) throw new ConflictException('Bu email zaten kullanımda');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { ...dto, password: hashed },
    });

    const { password, ...result } = user;
    return result;
  }

  async update(id: number, dto: UpdateUserDto, requesterRole: string) {
    const target = await this.findOne(id);

    if (requesterRole !== 'SUPER_ADMIN' && target.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Süper Admin düzenlenemez');
    }
    if (requesterRole !== 'SUPER_ADMIN' && dto.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Süper Admin rolü atanamaz');
    }

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: dto,
    });

    const { password, ...result } = user;
    return result;
  }

  async remove(id: number, requesterRole: string) {
    const target = await this.findOne(id);

    if (requesterRole !== 'SUPER_ADMIN' && target.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('Süper Admin silinemez');
    }

    await this.prisma.user.delete({ where: { id } });
    return { message: 'Kullanıcı silindi' };
  }
}