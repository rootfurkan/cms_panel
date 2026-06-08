import { IsEnum, IsOptional, IsString, IsArray, IsDateString } from 'class-validator';
import { PostStatus } from '@prisma/client';

export class UpdatePostDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  excerpt?: string;

  @IsString()
  @IsOptional()
  featuredImage?: string;

  @IsEnum(PostStatus)
  @IsOptional()
  status?: PostStatus;

  @IsArray()
  @IsOptional()
  categoryIds?: number[];

  @IsArray()
  @IsOptional()
  tags?: string[];

  @IsOptional()
  publishedAt?: Date;

  @IsDateString()
  @IsOptional()
  scheduledAt?: string;

  @IsOptional()
  seoMeta?: {
    metaTitle?: string;
    metaDesc?: string;
    ogImage?: string;
  };
}