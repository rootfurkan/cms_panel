import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FormsService {
  constructor(private prisma: PrismaService) {}

  private withShortcode<T extends { slug: string }>(form: T) {
    return { ...form, shortcode: `[form slug="${form.slug}"]` };
  }

  async findAll() {
    const forms = await this.prisma.form.findMany({ orderBy: { createdAt: 'desc' } });
    return forms.map((form) => this.withShortcode(form));
  }

  async findOne(id: number) {
    const form = await this.prisma.form.findUnique({ where: { id } });
    if (!form) throw new NotFoundException('Form bulunamadi');
    return this.withShortcode(form);
  }

  async findBySlug(slug: string) {
    const form = await this.prisma.form.findFirst({ where: { slug } });
    if (!form) throw new NotFoundException('Form bulunamadi');
    return this.withShortcode(form);
  }

  async submit(id: number, data: any) {
    const form = await this.findOne(id);
    const subject = `Form Gonderimi: ${form.name}`;
    const body = Object.entries(data)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    await this.prisma.message.create({
      data: {
        name: data['Ad Soyad'] || data.name || 'Form Kullanicisi',
        email: data['Email'] || data.email || 'noreply@form.com',
        phone: data['Telefon'] || data.phone || null,
        subject,
        body,
      },
    });

    return { success: true, message: 'Form gonderildi' };
  }

  async create(data: { name: string; slug: string; fields: string }) {
    const created = await this.prisma.form.create({ data });
    return this.withShortcode(created);
  }

  async update(id: number, data: Partial<{ name: string; slug: string; fields: string; isActive: boolean }>) {
    await this.findOne(id);
    const updated = await this.prisma.form.update({ where: { id }, data });
    return this.withShortcode(updated);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.form.delete({ where: { id } });
    return { message: 'Form silindi' };
  }
}

