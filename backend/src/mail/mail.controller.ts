import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { MailService, SendReplyDto, SendBulkDto, TestSmtpDto } from './mail.service';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';

@Controller('mail')
@UseGuards(JwtAuthGuard)
export class MailController {
  constructor(private mailService: MailService) {}

  @Post('test')
  test(@Body() dto: TestSmtpDto) { return this.mailService.testConnection(dto); }

  @Post('reply')
  reply(@Body() dto: SendReplyDto) { return this.mailService.sendReply(dto); }

  @Post('bulk')
  bulk(@Body() dto: SendBulkDto) { return this.mailService.sendBulk(dto); }

  @Get('templates')
  getTemplates() { return this.mailService.getTemplates(); }

  @Post('templates')
  createTemplate(@Body() data: { name: string; subject: string; body: string }) {
    return this.mailService.createTemplate(data);
  }

  @Put('templates/:id')
  updateTemplate(@Param('id', ParseIntPipe) id: number, @Body() data: any) {
    return this.mailService.updateTemplate(id, data);
  }

  @Delete('templates/:id')
  deleteTemplate(@Param('id', ParseIntPipe) id: number) {
    return this.mailService.deleteTemplate(id);
  }

  @Get('logs')
  getLogs() { return this.mailService.getLogs(); }
}