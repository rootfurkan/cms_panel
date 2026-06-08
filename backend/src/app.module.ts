import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './core/auth/auth.module';
import { UsersModule } from './core/users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { PagesModule } from './content/pages/pages.module';
import { PostsModule } from './content/posts/posts.module';
import { CategoriesModule } from './content/categories/categories.module';
import { MediaModule } from './media/media.module';
import { MenusModule } from './menus/menus.module';
import { MessagesModule } from './messages/messages.module';
import { SettingsModule } from './settings/settings.module';
import { ModulesModule } from './modules/modules.module';
import { SeoModule } from './seo/seo.module';
import { PortfolioModule } from './modules/portfolio/portfolio.module';
import { ServicesModule } from './modules/services/services.module';
import { GalleryModule } from './modules/gallery/gallery.module';
import { FormsModule } from './modules/forms/forms.module';
import { ReferencesModule } from './modules/references/references.module';
import { ScheduleModule } from '@nestjs/schedule';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },   // 10 istek/saniye
      { name: 'medium', ttl: 60000, limit: 200 }, // 200 istek/dakika
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    PagesModule,
    PostsModule,
    CategoriesModule,
    MediaModule,
    MenusModule,
    MessagesModule,
    SettingsModule,
    ModulesModule,
    SeoModule,
    PortfolioModule,
    ServicesModule,
    GalleryModule,
    FormsModule,
    ReferencesModule,
    ScheduleModule.forRoot(),
    MailModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}