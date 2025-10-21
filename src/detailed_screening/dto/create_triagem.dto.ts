import { ApiProperty } from '@nestjs/swagger';
import { TipoApi } from '@prisma/client';
import { IsString, IsInt, IsDateString, IsEnum } from 'class-validator';

export class CreateTriagemDto {

  @ApiProperty({ description: 'Descrição do problema que o projeto pretende resolver.' })
  @IsString()
  problema: string;

  @ApiProperty({ description: 'Solução proposta pelo projeto para o problema identificado.' })
  @IsString()
  solucao: string;

  @ApiProperty({ description: 'Benefícios gerais que o projeto trará.' })
  @IsString()
  beneficios: string;

  // @ApiProperty({ description: 'id do desafio.' })
  // @IsString()
  // challengeId: string

  @ApiProperty({ description: 'Nome da API envolvida no projeto ou desafio.' })
  @IsString()
  api: string;

  @ApiProperty({
    description: 'Tipo da API.',
    enum: TipoApi,
    example: 'API_EXTERNA',
  })
  @IsEnum(TipoApi)
  tipoApi: TipoApi


  @ApiProperty({ description: 'Tecnologias e stacks utilizadas no projeto.' })
  @IsString()
  stackes: string;

  @ApiProperty({ description: 'Número de sprints estimadas para a entrega do projeto.' })
  @IsString()
  numeroDeSprints: string;

  @ApiProperty({ description: 'Avaliação da viabilidade técnica do projeto (ex.: de 1 a 5).' })
  @IsInt()
  viabilidade_tecnica: number;

  @ApiProperty({ description: 'Valor estimado do investimento necessário para o projeto.' })
  @IsString()
  investimento: string;

  @ApiProperty({ description: 'Custo do projeto ou solução.' })
  @IsString()
  custo: string;

  @ApiProperty({ description: 'Benefícios mensais esperados do projeto.' })
  @IsString()
  beneficiosMensal: string;

  @ApiProperty({ description: 'Impacto financeiro do projeto (ex.: de 1 a 5).' })
  @IsInt()
  Impacto_financeiro: number;

  @ApiProperty({ description: 'Pilar estratégico ao qual o projeto se alinha.' })
  @IsString()
  pilarEstrategico: string;

  @ApiProperty({ description: 'Aderência estratégica do projeto (ex.: de 1 a 5).' })
  @IsInt()
  Aderencia_estrategica: number;

  @ApiProperty({ description: 'Principal risco identificado no projeto.' })
  @IsString()
  principalRisco: string;

  @ApiProperty({ description: 'Mitigação prevista para o risco identificado.' })
  @IsString()
  mitigacao: string;

  @ApiProperty({ description: 'Responsável pelo acompanhamento ou execução do projeto.' })
  @IsString()
  responsavel: string;

  @ApiProperty({ description: 'Prazo final para a entrega do projeto.', example: '2025-10-20' })
  @IsDateString()
  prazo: string;

  @ApiProperty({ description: 'Avaliação do risco do projeto (ex.: de 1 a 5).' })
  @IsInt()
  Risco: number;

}
