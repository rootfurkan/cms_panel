import { Controller, Get, Post, Body, UseGuards, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SeoService } from './seo.service';
import { JwtAuthGuard } from '../core/auth/guards/jwt-auth.guard';

@Controller('seo')
export class SeoController {
  constructor(private seoService: SeoService) {}

  @Get('settings')
  @UseGuards(JwtAuthGuard)
  getSettings() {
    return this.seoService.getSettings();
  }

  @Post('settings')
  @UseGuards(JwtAuthGuard)
  updateSettings(@Body() settings: { key: string; value: string }[]) {
    return this.seoService.updateSettings(settings);
  }

  @Get('sitemap.xml')
  async getSitemap(@Res() res: Response) {
    const baseUrl = process.env.SITE_URL || 'http://localhost:3000';
    const xml = await this.seoService.generateSitemap(baseUrl);
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  }
}