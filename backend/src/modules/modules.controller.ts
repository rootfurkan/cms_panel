import { Controller, Get, Put, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../core/auth/guards/roles.guard';
import { Roles } from '../core/auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('public/modules')
export class PublicModulesController {
  constructor(private modulesService: ModulesService) {}

  @Get('active')
  findActive() {
    return this.modulesService.findActive();
  }
}

@Controller('modules')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ModulesController {
  constructor(private modulesService: ModulesService) {}

  @Get()
  findAll() {
    return this.modulesService.findAll();
  }

  @Put(':slug/toggle')
  @Roles(Role.SUPER_ADMIN)
  toggle(@Param('slug') slug: string, @Body('isActive') isActive: boolean) {
    return this.modulesService.toggle(slug, isActive);
  }

  @Post('seed')
  @Roles(Role.SUPER_ADMIN)
  seed() {
    return this.modulesService.seedModules();
  }
}
