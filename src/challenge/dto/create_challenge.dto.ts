import { ApiProperty } from '@nestjs/swagger';
import { ChallengeArea } from '@prisma/client';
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
    description: 'A área do desafio.',
  })
  @IsEnum(ChallengeArea)
  area: ChallengeArea;

  @ApiProperty({
    example: 'Crie uma solução inovadora para otimizar processos de logística usando inteligência artificial.',
    description: 'Uma descrição detalhada do desafio.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: 'Alinhado às metas estratégicas da empresa.',
    description: 'Explica como o desafio se alinha à estratégia organizacional.',
  })
  @IsString()
  strategic_alignment: string;

  @ApiProperty({
    example: 'Apresenta alto potencial de inovação no uso de tecnologias emergentes.',
    description: 'Descreve o potencial inovador da proposta.',
  })
  @IsString()
  innovative_potential: string;

  @ApiProperty({
    example: 'Contribui para a eficiência operacional e aumento de receita.',
    description: 'Indica a relevância do desafio para o negócio.',
  })
  @IsString()
  business_relevance: string;
}