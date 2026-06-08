import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { MenusService, CreateMenuDto, CreateMenuItemDto } from './menus.service';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';

@Controller('public/menus')
export class MenusPublicController {
  constructor(private menusService: MenusService) {}

  @Get()
  findAll() { return this.menusService.findAll(); }

  @Get('location/:location')
  findByLocation(@Param('location') location: string) { return this.menusService.findByLocation(location); }
}

@Controller('menus')
@UseGuards(JwtAuthGuard)
export class MenusController {
  constructor(private menusService: MenusService) {}

  @Get()
  findAll() { return this.menusService.findAll(); }

  @Get('location/:location')
  findByLocation(@Param('location') location: string) { return this.menusService.findByLocation(location); }

  @Post()
  createMenu(@Body() dto: CreateMenuDto) { return this.menusService.createMenu(dto); }

  @Put(':id/items')
  updateMenuItems(@Param('id', ParseIntPipe) id: number, @Body() body: { items: CreateMenuItemDto[] }) {
    return this.menusService.updateMenuItems(id, body.items);
  }

  @Delete(':id')
  removeMenu(@Param('id', ParseIntPipe) id: number) { return this.menusService.removeMenu(id); }
}