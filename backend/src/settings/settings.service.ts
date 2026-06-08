import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const settings = await this.prisma.setting.findMany();
    return settings.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
  }

  async findByGroup(group: string) {
    const settings = await this.prisma.setting.findMany({ where: { group } });
    return settings.reduce((acc, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
  }

  async upsert(key: string, value: string, group = 'general') {
    return this.prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value, group },
    });
  }

  async upsertMany(settings: { key: string; value: string; group?: string }[]) {
    await Promise.all(
      settings.map((s) => this.upsert(s.key, s.value, s.group)),
    );
    return { message: 'Ayarlar kaydedildi' };
  }
}