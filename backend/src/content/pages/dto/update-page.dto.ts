import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PageStatus } from '@prisma/client';

export class UpdatePageDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsEnum(PageStatus)
  @IsOptional()
  status?: PageStatus;

  @IsOptional()
  parentId?: number;

  @IsOptional()
  sections?: Record<string, string>;

  @IsOptional()
  seoMeta?: {
    metaTitle?: string;
    metaDesc?: string;
    ogImage?: string;
  };
}