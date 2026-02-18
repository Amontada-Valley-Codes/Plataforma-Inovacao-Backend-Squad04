import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min, Max } from 'class-validator';

export class UpdateIceConfigDto {
  @ApiProperty({ description: 'Peso para o critério de Impacto', example: 1.5 })
  @IsNumber()
  weightImpact: number;

  @ApiProperty({ description: 'Peso para o critério de Confiança', example: 1.0 })
  @IsNumber()
  weightConfidence: number;

  @ApiProperty({ description: 'Peso para o critério de Facilidade', example: 0.8 })
  @IsNumber()
  weightEase: number;

  @ApiProperty({ description: 'Pontuação mínima para aprovação da iniciativa', example: 12.0 })
  @IsNumber()
  cutoffPoint: number;
}