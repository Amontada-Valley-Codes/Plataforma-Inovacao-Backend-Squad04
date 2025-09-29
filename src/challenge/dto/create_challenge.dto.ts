import { ApiProperty } from '@nestjs/swagger';
import { ChallengeArea, ChallengeVisibility } from '@prisma/client';
import { IsString, IsNotEmpty, IsDateString, IsEnum, IsOptional } from 'class-validator';

export class createChallengeDto {
  @ApiProperty({
    example: 'Desafio de Inovação em IA',
    description: 'O nome do desafio.',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: '2025-10-27T00:00:00.000Z',
    description: 'A data de início do desafio.',
  })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({
    example: '2025-12-27T00:00:00.000Z',
    description: 'A data de término do desafio.',
  })
  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @ApiProperty({
    example: 'TECHNOLOGY',
    enum: ChallengeArea,
    description: 'Area do desafio.',
  })
  @IsEnum(ChallengeArea)
  @IsNotEmpty()
  area: ChallengeArea;

  @ApiProperty({
    example: 'Crie uma solução inovadora para otimizar processos de logística usando inteligência artificial.',
    description: 'Uma descrição detalhada do desafio.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: 'PUBLIC',
    enum: ChallengeVisibility,
    description: 'A visibilidade do desafio (PÚBLICO ou INTERNO).',
  })
  @IsEnum(ChallengeVisibility)
  @IsNotEmpty()
  visibility: ChallengeVisibility;

  @IsOptional()
  strategic_alignment?: string

  @IsOptional()
  innovative_potential?: string

  @IsOptional()
  business_relevance?: string
}