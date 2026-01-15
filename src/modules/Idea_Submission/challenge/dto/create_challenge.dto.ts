import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsEmail, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import {
  ChallengeStatus,
  ChallengeVisibility,
  CompanySector,
  ProponentParticipation,
} from '@prisma/client';

export class createChallengeDto {
  @ApiProperty({ description: 'Título do desafio' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Nome completo do proponente' })
  @IsString()
  proponentName: string;

  @ApiProperty({ description: 'E-mail do proponente', example: 'proponente@empresa.com' })
  @IsEmail()
  proponentEmail: string;

  @ApiProperty({
    description: 'Área/departamento do proponente',
    enum: CompanySector,
  })
  @IsEnum(CompanySector)
  proponentArea: CompanySector;

  @ApiProperty({ description: 'Descrição do problema identificado' })
  @IsString()
  problemDescription: string;

  @ApiProperty({ description: 'Há quanto tempo o problema existe' })
  @IsString()
  problemDuration: string;

  @ApiProperty({ description: 'Solução atual para o problema' })
  @IsString()
  currentSolution: string;

  @ApiProperty({ description: 'Relevância do problema para a organização' })
  @IsString()
  problemRelevance: string;

  @ApiProperty({
    description: 'IDs dos objetivos estratégicos associados ao desafio',
    type: [String],
    example: ['uuid-1', 'uuid-2'],
  })
  @IsArray()
  @IsString({ each: true })
  strategicObjectiveIds: string[];

  @ApiProperty({ description: 'Indicadores ou metas atuais da área' })
  @IsString()
  currentIndicators: string;

  @ApiProperty({ description: 'Impactos esperados com a implementação da ideia' })
  @IsString()
  expectedImpacts: string;

  @ApiProperty({
    description: 'Áreas envolvidas ou impactadas',
    enum: CompanySector,
    isArray: true,
  })
  @IsArray()
  @IsEnum(CompanySector, { each: true })
  involvedAreas: CompanySector[];

  @ApiProperty({ description: 'Restrições ou dependências iniciais' })
  @IsString()
  initialConstraints: string;

  @ApiProperty({
    description: 'Forma de participação do proponente se aprovado',
    enum: ProponentParticipation,
  })
  @IsEnum(ProponentParticipation)
  proponentParticipation: ProponentParticipation;

  // @ApiPropertyOptional({ description: 'Alinhamento estratégico' })
  // @IsOptional()
  // @IsString()
  // strategic_alignment?: string;

  // @ApiPropertyOptional({ description: 'Potencial inovador' })
  // @IsOptional()
  // @IsString()
  // innovative_potential?: string;

  // @ApiPropertyOptional({ description: 'Relevância para o negócio' })
  // @IsOptional()
  // @IsString()
  // business_relevance?: string;

  // @ApiPropertyOptional({
  //   description: 'Visibilidade do desafio',
  //   enum: ChallengeVisibility,
  //   default: ChallengeVisibility.PRIVATE,
  // })
  // @IsOptional()
  // @IsEnum(ChallengeVisibility)
  // visibility?: ChallengeVisibility;

  // @ApiPropertyOptional({
  //   description: 'Status do desafio',
  //   enum: ChallengeStatus,
  //   default: ChallengeStatus.GENERATION,
  // })
  // @IsOptional()
  // @IsEnum(ChallengeStatus)
  // status?: ChallengeStatus;
}
