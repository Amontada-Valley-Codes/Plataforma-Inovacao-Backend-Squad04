import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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

enum ResourceType {
  PEOPLE = 'PEOPLE',
  TECHNOLOGY = 'TECHNOLOGY',
  FINANCIAL = 'FINANCIAL',
  OTHER = 'OTHER',
}

class CreateResourceDto {
  @ApiProperty({
    description: 'Tipo do recurso necessário para o MVP',
    enum: ResourceType,
    example: ResourceType.TECHNOLOGY,
  })
  @IsEnum(ResourceType)
  @IsNotEmpty()
  type: ResourceType;

  @ApiProperty({
    description: 'Descrição do recurso',
    example: 'Servidor PostgreSQL gerenciado',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
}

export class CreateKpiDto {
  @ApiProperty({
    description: 'Nome do KPI',
    example: 'Taxa de Conversão',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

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

export class CreateMvpCanvasDto {
  @ApiProperty({
    description: 'Público-alvo do MVP',
    example: 'Pequenos empreendedores',
  })
  @IsString()
  @IsNotEmpty()
  targetAudience: string;

  @ApiProperty({
    description: 'Proposta de valor do MVP',
    example: 'Automatizar processos financeiros',
  })
  @IsString()
  @IsNotEmpty()
  valueProposal: string;

  @ApiProperty({
    description: 'Funcionalidades principais do MVP',
    example: ['Dashboard', 'Relatórios', 'Alertas'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  features: string[];

  @ApiProperty({
    description: 'Recursos necessários para o MVP',
    type: [CreateResourceDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateResourceDto)
  resources: CreateResourceDto[];

  @ApiProperty({
    description: 'Lista de KPIs do MVP',
    type: [CreateKpiDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateKpiDto)
  kpis: CreateKpiDto[];
}