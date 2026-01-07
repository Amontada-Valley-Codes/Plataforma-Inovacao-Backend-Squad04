import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsJSON, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateKpisDto {
  @ApiProperty({
    example: 'Precisão dos sensores',
    description: 'Nome do KPI que será medido durante a experimentação.',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: '95%',
    description: 'Meta esperada para o KPI.',
  })
  @IsOptional()
  @IsString()
  target?: string;
}
