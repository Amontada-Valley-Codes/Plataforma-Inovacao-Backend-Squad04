import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ResourceType {
  PEOPLE = 'PEOPLE',
  TECHNOLOGY = 'TECHNOLOGY',
  FINANCIAL = 'FINANCIAL',
  OTHER = 'OTHER',
}

export class UpdateResourceDto {
  @ApiPropertyOptional({
    description: 'Tipo do recurso necessário para o MVP',
    enum: ResourceType,
    example: ResourceType.TECHNOLOGY,
  })
  @IsOptional()
  @IsEnum(ResourceType)
  type?: ResourceType;

  @ApiPropertyOptional({
    description: 'Descrição do recurso',
    example: 'Servidor PostgreSQL gerenciado',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateKpiDto {
  @ApiPropertyOptional({
    description: 'Nome do KPI',
    example: 'Taxa de Conversão',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Métrica utilizada para medir o KPI',
    example: '% de usuários ativos',
  })
  @IsOptional()
  @IsString()
  metric?: string;

  @ApiPropertyOptional({
    description: 'Meta esperada do KPI',
    example: '30%',
  })
  @IsOptional()
  @IsString()
  target?: string;
}

export class UpdateMvpCanvasDto {
  @ApiPropertyOptional({
    description: 'Público-alvo do MVP',
    example: 'Pequenos empreendedores',
  })
  @IsOptional()
  @IsString()
  targetAudience?: string;

  @ApiPropertyOptional({
    description: 'Proposta de valor do MVP',
    example: 'Automatizar processos financeiros',
  })
  @IsOptional()
  @IsString()
  valueProposal?: string;

  @ApiPropertyOptional({
    description: 'Funcionalidades principais do MVP',
    example: ['Dashboard', 'Relatórios', 'Alertas'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiPropertyOptional({
    description: 'Recursos necessários para o MVP',
    type: [UpdateResourceDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateResourceDto)
  resources?: UpdateResourceDto[];

  @ApiPropertyOptional({
    description: 'Lista de KPIs do MVP',
    type: [UpdateKpiDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateKpiDto)
  kpis?: UpdateKpiDto[];
}
