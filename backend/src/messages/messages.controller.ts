import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { MessagesService, CreateMessageDto } from './messages.service';
import { MessageStatus } from '@prisma/client';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';

@Controller('messages')
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  // İletişim formu: dakikada max 3 gönderim (spam koruması)
  @Throttle({ short: { ttl: 60000, limit: 3 } })
  @Post()
  create(@Body() dto: CreateMessageDto) {
    return this.messagesService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Query('status') status?: MessageStatus) {
    return this.messagesService.findAll(status);
  }

  @Get('unread-count')
  @UseGuards(JwtAuthGuard)
  getUnreadCount() {
    return this.messagesService.getUnreadCount();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.messagesService.findOne(id);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: MessageStatus,
  ) {
    return this.messagesService.updateStatus(id, status);
  }

  @Delete('bulk')
  @UseGuards(JwtAuthGuard)
  removeMany(@Body('ids') ids: number[]) {
    return this.messagesService.removeMany(ids);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.messagesService.remove(id);
  }
}