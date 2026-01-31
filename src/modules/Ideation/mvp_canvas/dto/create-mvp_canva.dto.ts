import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsArray,
    IsJSON,
    IsNotEmpty,
    IsObject,
    IsOptional,
    IsString,
    IsUUID,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateKpiDto {
    @ApiProperty({
        description: 'Nome do KPI',
        example: 'Taxa de Conversão',
    })
    @IsString()
    name: string;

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
        example: 'Dashboard, relatórios e alertas',
    })
    @IsString()
    @IsNotEmpty()
    features: string;

    @ApiProperty({
        description: 'Recursos necessários para o MVP',
        example: { equipe: 3, tecnologias: ['NestJS', 'Postgres'] },
        type: Object,
    })
    @IsObject()
    resources: Record<string, any>;

    @ApiProperty({
        description: 'ID do desafio relacionado',
        example: '8f1a3e4d-1234-4cde-9abc-123456789abc',
    })
    @IsUUID()
    challengeId: string;

    @ApiProperty({
        description: 'Lista de KPIs do MVP',
        type: [CreateKpiDto],
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateKpiDto)
    kpis: CreateKpiDto[];
}
