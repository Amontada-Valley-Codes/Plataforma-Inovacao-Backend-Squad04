import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, IsString, MaxLength, IsArray } from 'class-validator';

export class CreateSolutionScaleDto {

  @ApiProperty({
    description: 'Custo total da solução (valor deve ser maior ou igual a 0)',
    example: 50000,
  })
  @IsInt()
  @Min(0)
  totalCost: number;

  @ApiProperty({
    description: 'Benefícios financeiros esperados com a escala da solução',
    example: 120000,
  })
  @IsInt()
  @Min(0)
  expectedFinancialBenefit: number;

  @ApiProperty({
    description: 'Descrição detalhada dos benefícios financeiros (máx. 500 caracteres)',
    example: 'Redução de custos operacionais em 30% e aumento de receita recorrente.',
    maxLength: 500,
  })
  @IsString()
  @MaxLength(500)
  benefitDescription: string;

  @ApiProperty({
    description: 'Lista de riscos identificados com suas respectivas ações mitigadoras',
    example: [
      'Risco de atraso na implementação - Mitigação: acompanhamento semanal.',
      'Risco de resistência da equipe - Mitigação: treinamento prévio.',
    ],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  risksAndMitigations: string[];
}
