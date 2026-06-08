import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { FormsService } from './forms.service';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';

@Controller('forms')
export class FormsController {
  constructor(private formsService: FormsService) {}

@Get()
findAll() { return this.formsService.findAll(); }

@Get('slug/:slug')
findBySlug(@Param('slug') slug: string) { return this.formsService.findBySlug(slug); }

@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) { return this.formsService.findOne(id); }

  @Post(':id/submit')
  submit(@Param('id', ParseIntPipe) id: number, @Body() data: any) {
    return this.formsService.submit(id, data);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: any) { return this.formsService.create(dto); }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.formsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) { return this.formsService.remove(id); }
}