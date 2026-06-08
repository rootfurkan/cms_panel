import { Module } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { SettingsController, SettingsPublicController } from './settings.controller';

@Module({
  providers: [SettingsService],
  controllers: [SettingsController, SettingsPublicController],
  exports: [SettingsService],
})
export class SettingsModule {}