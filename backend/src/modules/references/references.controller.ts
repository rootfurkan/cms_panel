import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ReferencesService } from './references.service';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';

@Controller('references')
export class ReferencesController {
  constructor(private referencesService: ReferencesService) {}

  @Get()
  findAll() { return this.referencesService.findAll(); }

  @Get('public')
  findActive() { return this.referencesService.findActive(); }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.referencesService.findOne(id); }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: any) { return this.referencesService.create(dto); }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.referencesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) { return this.referencesService.remove(id); }
}
