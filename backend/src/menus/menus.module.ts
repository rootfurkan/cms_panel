import { Module } from '@nestjs/common';
import { MenusService } from './menus.service';
import { MenusController, MenusPublicController } from './menus.controller';

@Module({
  providers: [MenusService],
  controllers: [MenusController, MenusPublicController],
  exports: [MenusService],
})
export class MenusModule {}