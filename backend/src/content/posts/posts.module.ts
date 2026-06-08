import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PostsController, PostsPublicController } from './posts.controller';
import { PostsScheduler } from './posts.scheduler';

@Module({
  providers: [PostsService, PostsScheduler],
  controllers: [PostsController, PostsPublicController],
})
export class PostsModule {}