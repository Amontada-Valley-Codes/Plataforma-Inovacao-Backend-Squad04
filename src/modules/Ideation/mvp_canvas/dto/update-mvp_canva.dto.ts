import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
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
  @IsNotEmpty()
  type?: ResourceType;

  @ApiPropertyOptional({
    description: 'Descrição do recurso',
    example: 'Servidor PostgreSQL gerenciado',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;
}

export class UpdateKpiDto {
  @ApiPropertyOptional({
    description: 'Nome do KPI',
    example: 'Taxa de Conversão',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    description: 'Métrica utilizada para medir o KPI',
    example: '% de usuários ativos',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  metric?: string;

  @ApiPropertyOptional({
    description: 'Meta esperada do KPI',
    example: '30%',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  target?: string;
}

export class UpdateMvpCanvasDto {
  @ApiPropertyOptional({
    description: 'Público-alvo do MVP',
    example: 'Pequenos empreendedores',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  targetAudience?: string;

  @ApiPropertyOptional({
    description: 'Proposta de valor do MVP',
    example: 'Automatizar processos financeiros',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  valueProposal?: string;

  @ApiPropertyOptional({
    description: 'Funcionalidades principais do MVP',
    example: ['Dashboard', 'Relatórios', 'Alertas'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  features?: string[];

  @ApiPropertyOptional({
    description: 'Recursos necessários para o MVP',
    type: [UpdateResourceDto],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpdateResourceDto)
  resources?: UpdateResourceDto[];

  @ApiPropertyOptional({
    description: 'Lista de KPIs do MVP',
    type: [UpdateKpiDto],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpdateKpiDto)
  kpis?: UpdateKpiDto[];
}