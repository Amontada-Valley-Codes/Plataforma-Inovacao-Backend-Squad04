import { ApiProperty, PartialType } from "@nestjs/swagger";
import { RecommendationType } from "@prisma/client";
import { Type } from "class-transformer";
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from "class-validator";

class KpiResultDto {
    @ApiProperty({
        description: 'ID do KPI previamente cadastrado',
        example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
    })
    @IsUUID()
    @IsString()
    @IsOptional()
    kpiId: string

    @ApiProperty({
        description: 'Valor numérico do KPI',
        example: 18.5
    })
    @IsNumber()
    @IsOptional()
    value?: number

    @ApiProperty({
        description: 'Descrição do resultado do KPI',
        example: 'Aumento após melhorias no fluxo de cadastro',
        maxLength: 600
    })
    @IsString()
    @IsOptional()
    @MaxLength(600)
    description?: string
}

export class createResultto {
    @ApiProperty({
        description: 'Resumo executivo da PoC',
        example:
            'A PoC demonstrou viabilidade técnica e impacto positivo nos indicadores definidos.',
        maxLength: 1000
    })
    @IsString()
    @MaxLength(1000)
    executiveSummary: string

    @ApiProperty({
        description: 'Aprendizados obtidos durante a execução da PoC',
        example:
            'Integração com sistemas legados demandou mais esforço que o previsto.',
        maxLength: 1000
    })
    @IsString()
    @MaxLength(1000)
    learnings: string


    @ApiProperty({
        description: 'Recomendação final sobre a PoC',
        enum: RecommendationType,
        example: RecommendationType.ADJUST
    })
    @IsEnum(RecommendationType)
    recommendation: RecommendationType

    @ApiProperty({
        description: 'Parecer detalhado que justifica a recomendação final',
        example:
            'Recomenda-se escalar a solução devido aos ganhos comprovados e baixo risco.',
        maxLength: 1000
    })
    @IsString()
    @MaxLength(1000)
    recommendationTxt: string


    @ApiProperty({
        description: 'Resultados quantitativos da PoC (KPIs)',
        type: [KpiResultDto]
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => KpiResultDto)
    kpis: KpiResultDto[]

}

export class UpdateResult extends PartialType(createResultto) { }

