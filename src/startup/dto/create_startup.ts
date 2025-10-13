import { IsArray, IsEnum, IsNotEmpty, IsObject, IsString } from 'class-validator';
import { maturity, ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class CreateStartupDto {
  @ApiProperty({
    description: 'Nome da startup. Deve ser único e representativo.',
    example: 'HealthTrack',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'CNPJ da startup, seguindo o formato padrão brasileiro.',
    example: '12.345.678/0001-90',
  })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  @ApiProperty({
    description: 'Segmento principal de atuação da startup.',
    enum: segment,
    example: 'TECHNOLOGY',
  })
  @IsEnum(segment)
  industry_segment: segment;

  @ApiProperty({
    description: 'Lista dos principais problemas resolvidos pela startup.',
    enum: ProblemSolved,
    isArray: true,
    example: ['HEALTHCARE', 'EDUCATION'],
  })
  @IsArray()
  @IsEnum(ProblemSolved, { each: true })
  problems_solved: ProblemSolved[];

  @ApiProperty({
    description: 'Lista de tecnologias utilizadas pela startup.',
    enum: TechnologyUsed,
    isArray: true,
    example: ['AI', 'IOT', 'BLOCKCHAIN'],
  })
  @IsArray()
  @IsEnum(TechnologyUsed, { each: true })
  technologies_used: TechnologyUsed[];

  @ApiProperty({
    description: 'Estágio de maturidade da startup, de acordo com o modelo de crescimento.',
    enum: maturity,
    example: 'IDEATION',
  })
  @IsEnum(maturity)
  maturity_stage: maturity;

  @ApiProperty({
    description: 'Localização da startup (cidade e estado).',
    example: 'São Paulo, SP',
  })
  @IsString()
  location: string;

  @ApiProperty({
    description: 'Lista com o nome completo dos fundadores da startup.',
    example: ['Maria Silva', 'João Pereira', 'Lucas Andrade'],
  })
  @IsArray()
  founders: string[];

  @ApiProperty({
    description: 'Descrição resumida do propósito e proposta de valor da startup.',
    example: 'Plataforma de IA para monitoramento de saúde em tempo real com wearables.',
  })
  @IsString()
  pitch: string;

  @ApiProperty({
    description: 'Links úteis relacionados à startup, como site, redes sociais e portfólio.',
    example: {
      website: 'https://healthtrack.com',
      linkedin: 'https://linkedin.com/company/healthtrack',
      instagram: 'https://instagram.com/healthtrack',
    },
  })
  @IsObject()
  useful_links: Record<string, string>;
}