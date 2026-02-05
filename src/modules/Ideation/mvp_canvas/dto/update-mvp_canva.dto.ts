import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateKpiDto } from './create-mvp_canva.dto';

export class UpdateMvpCanvaDto {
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
    example: 'Dashboard, relatórios e alertas',
  })
  @IsOptional()
  @IsString()
  features?: string;

  @ApiPropertyOptional({
    description: 'Recursos necessários para o MVP',
    example: { equipe: 3, tecnologias: ['NestJS', 'Postgres'] },
    type: Object,
  })
  @IsOptional()
  @IsObject()
  resources?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Lista de KPIs do MVP',
    type: [CreateKpiDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateKpiDto)
  kpis?: CreateKpiDto[];
}
