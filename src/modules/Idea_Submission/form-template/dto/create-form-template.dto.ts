import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateFormTemplateDto {
  @ApiProperty({
    description: 'Nome do template do formulário',
    example: 'Formulário de Inscrição',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}