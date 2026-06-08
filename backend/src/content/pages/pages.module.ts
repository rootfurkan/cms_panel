import { Module } from '@nestjs/common';
import { PagesService } from './pages.service';
import { PagesController, PagesPublicController } from './pages.controller';

@Module({
  providers: [PagesService],
  controllers: [PagesController, PagesPublicController],
})
export class PagesModule {}