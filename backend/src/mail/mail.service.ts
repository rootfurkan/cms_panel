import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IsString, IsInt, IsArray, IsEmail } from 'class-validator';
import * as nodemailer from 'nodemailer';

export class SendReplyDto {
  @IsInt()
  messageId: number;

  @IsString()
  subject: string;

  @IsString()
  body: string;
}

export class SendBulkDto {
  @IsString()
  subject: string;

  @IsString()
  body: string;

  @IsArray()
  recipients: string[];
}

export class TestSmtpDto {
  @IsEmail()
  to: string;
}

@Injectable()
export class MailService {
  constructor(private prisma: PrismaService) {}

  private async getTransport() {
    const keys = ['smtp_host', 'smtp_port', 'smtp_secure', 'smtp_user', 'smtp_pass', 'smtp_from_name', 'smtp_from_mail'];
    const dbSettings = await this.prisma.setting.findMany({ where: { key: { in: keys } } });
    const map = Object.fromEntries(dbSettings.map((s) => [s.key, s.value]));

    if (!map.smtp_host) throw new BadRequestException('SMTP ayarları yapılandırılmamış. Ayarlar > SMTP bölümünden yapılandırın.');

    const transport = nodemailer.createTransport({
      host: map.smtp_host,
      port: parseInt(map.smtp_port || '587'),
      secure: map.smtp_secure === 'true',
      auth: { user: map.smtp_user, pass: map.smtp_pass },
    });

    const from = `"${map.smtp_from_name || 'CMS'}" <${map.smtp_from_mail}>`;
    return { transport, from };
  }

  async testConnection(dto: TestSmtpDto) {
    try {
      const { transport, from } = await this.getTransport();
      await transport.sendMail({
        from,
        to: dto.to,
        subject: 'SMTP Test — CMS',
        html: '<p>SMTP bağlantısı başarıyla test edildi. Bu bir test mesajıdır.</p>',
      });
      return { success: true, message: 'Test maili gönderildi' };
    } catch (err) {
      throw new BadRequestException('SMTP hatası: ' + err.message);
    }
  }

  async sendReply(dto: SendReplyDto) {
    const message = await this.prisma.message.findUnique({ where: { id: dto.messageId } });
    if (!message) throw new BadRequestException('Mesaj bulunamadı');

    const { transport, from } = await this.getTransport();
    await transport.sendMail({
      from,
      to: message.email,
      subject: dto.subject,
      html: dto.body.replace(/\n/g, '<br>'),
    });

    await this.prisma.message.update({
      where: { id: dto.messageId },
      data: { status: 'READ' as any },
    });

    return { success: true };
  }

  async sendBulk(dto: SendBulkDto) {
    const { transport, from } = await this.getTransport();
    const results = { sent: 0, failed: 0, errors: [] as string[] };

    for (const recipient of dto.recipients) {
      try {
        await transport.sendMail({ from, to: recipient, subject: dto.subject, html: dto.body.replace(/\n/g, '<br>') });
        results.sent++;
      } catch (err) {
        results.failed++;
        results.errors.push(`${recipient}: ${err.message}`);
      }
    }

    await this.prisma.mailLog.create({
      data: {
        subject: dto.subject,
        body: dto.body,
        recipients: JSON.stringify(dto.recipients),
        sentCount: results.sent,
        failedCount: results.failed,
      },
    });

    return results;
  }

  async getTemplates() {
    return this.prisma.mailTemplate.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async createTemplate(data: { name: string; subject: string; body: string }) {
    return this.prisma.mailTemplate.create({ data });
  }

  async updateTemplate(id: number, data: { name?: string; subject?: string; body?: string }) {
    return this.prisma.mailTemplate.update({ where: { id }, data });
  }

  async deleteTemplate(id: number) {
    return this.prisma.mailTemplate.delete({ where: { id } });
  }

  async getLogs() {
    return this.prisma.mailLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async sendPasswordReset(to: string, name: string, resetLink: string) {
    const { transport, from } = await this.getTransport();
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:40px 20px;background:#f9f9f9;">
        <div style="background:#fff;border-radius:8px;padding:40px;box-shadow:0 2px 8px rgba(0,0,0,0.07);">
          <h2 style="margin:0 0 8px;color:#1a1a1a;font-size:22px;">Şifre Sıfırlama İsteği</h2>
          <p style="color:#555;margin:0 0 24px;font-size:15px;">Merhaba ${name},</p>
          <p style="color:#555;margin:0 0 24px;font-size:15px;">
            Hesabınız için bir şifre sıfırlama isteği aldık. Aşağıdaki butona tıklayarak yeni şifrenizi belirleyebilirsiniz.
          </p>
          <a href="${resetLink}" style="display:inline-block;padding:14px 32px;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;">
            Şifremi Sıfırla
          </a>
          <p style="color:#999;margin:24px 0 0;font-size:13px;">
            Bu bağlantı <strong>1 saat</strong> geçerlidir. Eğer bu isteği siz yapmadıysanız bu e-postayı dikkate almayın.
          </p>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
          <p style="color:#bbb;font-size:12px;margin:0;">Bu mesaj otomatik olarak gönderilmiştir, yanıtlamayınız.</p>
        </div>
      </div>
    `;
    await transport.sendMail({ from, to, subject: 'Şifre Sıfırlama', html });
  }
}