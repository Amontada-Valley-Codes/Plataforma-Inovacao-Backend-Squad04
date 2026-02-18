import { ApiProperty } from '@nestjs/swagger'
import { Decision } from '@prisma/client'
import { IsEnum, IsString, MaxLength } from 'class-validator'

export class CreatePreScreeningDecisionDto {
  @ApiProperty({
    description: 'Decisão do Escritório de Transformação na pré-triagem',
    enum: Decision,
    example: Decision.DISAPPROVE,
  })
  @IsEnum(Decision)
  decision: Decision

  @ApiProperty({
    description: 'Justificativa da decisão (obrigatória conforme regra de negócio)',
    example: 'A ideia não está alinhada à estratégia atual da organização.',
    maxLength: 1000,
    required: false,
  })
  @IsString()
  @MaxLength(1000)
  justification: string
}
