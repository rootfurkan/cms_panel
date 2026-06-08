import { Module } from '@nestjs/common';
import { ModulesService } from './modules.service';
import { ModulesController, PublicModulesController } from './modules.controller';

@Module({
  providers: [ModulesService],
  controllers: [ModulesController, PublicModulesController],
})
export class ModulesModule {}