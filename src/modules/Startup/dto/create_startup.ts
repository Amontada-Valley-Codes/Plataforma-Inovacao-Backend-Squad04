import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import {
  maturity,
  ProblemSolved,
  request_status,
  segment,
  TechnologyUsed,
} from '@prisma/client';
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
    description: 'Email principal de contato da startup.',
    example: 'contato@healthtrack.com',
  })
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Segmento principal de atuação da startup.',
    enum: segment,
    example: segment.TECHNOLOGY,
  })
  @IsEnum(segment)
  industry_segment: segment;

  @ApiProperty({
    description: 'Lista dos principais problemas resolvidos pela startup.',
    enum: ProblemSolved,
    isArray: true,
    example: [ProblemSolved.HEALTHCARE, ProblemSolved.EDUCATION],
  })
  @IsArray()
  @IsEnum(ProblemSolved, { each: true })
  problems_solved: ProblemSolved[];

  @ApiProperty({
    description: 'Lista de tecnologias utilizadas pela startup.',
    enum: TechnologyUsed,
    isArray: true,
    example: [TechnologyUsed.AI, TechnologyUsed.IOT, TechnologyUsed.BLOCKCHAIN],
  })
  @IsArray()
  @IsEnum(TechnologyUsed, { each: true })
  technologies_used: TechnologyUsed[];

  @ApiProperty({
    description: 'Estágio de maturidade da startup.',
    enum: maturity,
    example: maturity.IDEATION,
  })
  @IsEnum(maturity)
  maturity_stage: maturity;

  @ApiProperty({
    description: 'Localização da startup (cidade e estado).',
    example: 'São Paulo, SP',
  })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiProperty({
    description: 'Lista com o nome completo dos fundadores da startup.',
    example: ['Maria Silva', 'João Pereira', 'Lucas Andrade'],
  })
  @IsArray()
  @IsNotEmpty()
  founders: string[];

  @ApiProperty({
    description: 'Descrição resumida do propósito e proposta de valor da startup.',
    example:
      'Plataforma de IA para monitoramento de saúde em tempo real com dispositivos vestíveis.',
  })
  @IsString()
  @IsNotEmpty()
  pitch: string;

  @ApiProperty({
    description:
      'Links úteis relacionados à startup (site, redes sociais, portfólio etc).',
    example: {
      website: 'https://healthtrack.com',
      linkedin: 'https://linkedin.com/company/healthtrack',
      instagram: 'https://instagram.com/healthtrack',
    },
  })
  @IsObject()
  useful_links: Record<string, string>;

  @ApiProperty({
    description: 'Descrição detalhada sobre a startup e sua proposta.',
    example:
      'A HealthTrack desenvolve soluções baseadas em IA para acompanhamento remoto de pacientes crônicos.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: "liderX@gmail.com",
    description: "email do líder",
  })
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @IsNotEmpty()
  liderEmail: string

  @ApiProperty({ example: '11999999999', description: 'Telefone do lider (apenas números, ex: 11999999999)' })
  @IsString()
  @IsNotEmpty({ message: 'O telefone é obrigatório.' })
  @Matches(
    /^(\+?\d{1,3}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{7,}$/,
    {
      message: 'O telefone deve conter apenas números, espaços, parênteses ou hífens. Ex: +55 11 91234-5678',
    },
  )
  liderPhone: string
}
