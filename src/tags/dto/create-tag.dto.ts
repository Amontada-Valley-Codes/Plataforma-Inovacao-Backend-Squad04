import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { TagCategory } from '../enum/tag-category.enum';

export class CreateTagDto {
  @ApiProperty({ example: 'Sustentabilidade', description: 'Nome da tag' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Tag relacionada à sustentabilidade e meio ambiente', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: TagCategory, example: TagCategory.THEME })
  @IsEnum(TagCategory)
  category: TagCategory;
}
