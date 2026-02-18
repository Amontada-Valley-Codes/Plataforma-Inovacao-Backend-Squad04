import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';
export class UpdateIceScoreDto {
  @ApiProperty({
    description: 'Impacto da funcionalidade (quão valiosa ela é)',
    minimum: 1,
    maximum: 5,
    default: 3,
  })
  @IsInt() 
  @Min(1) 
  @Max(5)
  impactScore: number;

  @ApiProperty({
    description: 'Confiança na estimativa e no sucesso da implementação',
    minimum: 1,
    maximum: 5,
    default: 3,
  })
  @IsInt() 
  @Min(1) 
  @Max(5)
  confidenceScore: number;

  @ApiProperty({
    description: 'Facilidade de implementação (esforço necessário)',
    minimum: 1,
    maximum: 5,
    default: 3,
  })
  @IsInt() 
  @Min(1) 
  @Max(5)
  easeScore: number;
}