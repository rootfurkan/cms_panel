import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../core/auth/decorators/current-user.decorator';

@Controller('public/pages')
export class PagesPublicController {
  constructor(private pagesService: PagesService) {}

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.pagesService.findBySlug(slug);
  }
}

@Controller('pages')
@UseGuards(JwtAuthGuard)
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Put('slug/:slug/sections')
  upsertBySlug(@Param('slug') slug: string, @Body() dto: UpdatePageDto, @CurrentUser() user: any) {
    return this.pagesService.upsertBySlug(slug, dto, user.id);
  }

  @Get()
  findAll() { return this.pagesService.findAll(); }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.pagesService.findOne(id); }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) { return this.pagesService.findBySlug(slug); }

  @Post()
  create(@Body() dto: CreatePageDto, @CurrentUser() user: any) { return this.pagesService.create(dto, user.id); }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePageDto) { return this.pagesService.update(id, dto); }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.pagesService.remove(id); }
}