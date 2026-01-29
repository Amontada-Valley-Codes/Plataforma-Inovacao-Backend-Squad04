import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { IdeiaDecisionType } from '@prisma/client';

export class DecideIdeaDto {
  @ApiProperty({
    description: 'Decisão da ideia pelo Escritório de Transformação',
    enum: IdeiaDecisionType,
    example: IdeiaDecisionType.APPROVED,
  })
  @IsEnum(IdeiaDecisionType)
  decision: IdeiaDecisionType;

  @ApiPropertyOptional({
    description:
      'Justificativa obrigatória quando a decisão for REJECTED ou ADJUSTMENT_REQUESTED',
    example: 'A ideia precisa de mais detalhes técnicos',
  })
  @IsOptional()
  @IsString()
  justification?: string;
}
