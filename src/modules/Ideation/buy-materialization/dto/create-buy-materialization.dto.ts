import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class CreateBuyMaterializationDto {
  @ApiProperty({
    description: 'Descrição do problema no formato HMW (How Might We)',
    example: 'Como podemos melhorar a experiência do cliente no processo de compras?',
  })
  @IsString()
  @IsNotEmpty()
  hmwProblem: string;

  @ApiProperty({
    description: 'Critérios utilizados para seleção das propostas',
    example: [
      'Viabilidade técnica',
      'Custo-benefício',
      'Impacto estratégico',
      'Prazo de implementação',
    ],
    isArray: true,
  })
  @Transform(({ value }) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    return value.split(',').map((v) => v.trim());
  }
  return [];
})
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  selectionCriteria: string[];

  @ApiProperty({
    description: 'Regras do desafio de compras e contratação',
    example:
      'O fornecedor deve apresentar proposta técnica e comercial em até 15 dias corridos.',
  })
  @IsString()
  @IsNotEmpty()
  challengeRules: string;
}
