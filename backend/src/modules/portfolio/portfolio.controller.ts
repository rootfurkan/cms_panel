import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PortfolioService, CreateProjectDto, CreateProjectCategoryDto } from './portfolio.service';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../core/auth/guards/roles.guard';
import { Roles } from '../../core/auth/decorators/roles.decorator';

@Controller('portfolio')
export class PortfolioController {
  constructor(private portfolioService: PortfolioService) {}

  @Get()
  findAll() { return this.portfolioService.findAll(); }

  @Get('categories')
  findAllCategories() { return this.portfolioService.findAllCategories(); }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) { return this.portfolioService.findBySlug(slug); }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.portfolioService.findOne(id); }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'EDITOR')
  create(@Body() dto: CreateProjectDto) { return this.portfolioService.create(dto); }

  @Post('categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'EDITOR')
  createCategory(@Body() dto: CreateProjectCategoryDto) { return this.portfolioService.createCategory(dto); }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'EDITOR')
  updateCategory(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateProjectCategoryDto>) {
    return this.portfolioService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  removeCategory(@Param('id', ParseIntPipe) id: number) { return this.portfolioService.removeCategory(id); }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'EDITOR')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateProjectDto>) {
    return this.portfolioService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) { return this.portfolioService.remove(id); }
}
