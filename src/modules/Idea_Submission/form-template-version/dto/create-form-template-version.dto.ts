import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateFormTemplateVersionDto {
  @ApiProperty({
    description: 'ID do template de formulário ao qual esta versão pertence',
    example: 'a3f1b9e4-7f12-4b89-9a2c-1f8a9c4d1234',
  })
  @IsString()
  @IsNotEmpty()
  templateId: string;
}
