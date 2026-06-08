import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';

@Controller('public/settings')
export class SettingsPublicController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  findAll() { return this.settingsService.findAll(); }

  @Get('group/:group')
  findByGroup(@Param('group') group: string) { return this.settingsService.findByGroup(group); }
}

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  findAll() { return this.settingsService.findAll(); }

  @Get('group/:group')
  findByGroup(@Param('group') group: string) { return this.settingsService.findByGroup(group); }

  @Post()
  upsertMany(@Body() settings: { key: string; value: string; group?: string }[]) {
    return this.settingsService.upsertMany(settings);
  }
}