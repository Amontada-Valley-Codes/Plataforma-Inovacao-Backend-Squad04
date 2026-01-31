import { ApiProperty, PartialType } from "@nestjs/swagger";
import { RecommendationType } from "@prisma/client";
import { IsArray, IsEnum, IsString, IsUUID, MaxLength } from "class-validator";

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
        description:
            'Lista de IDs dos KPIs previamente cadastrados que compõem o relatório',
        example: [
            'f47ac10b-58cc-4372-a567-0e02b2c3d479',
            '13e43b51-ea36-4a19-b4ee-3c02e66b86d2'
        ],
        type: [String]
    })
    @IsArray()
    @IsUUID('4', { each: true })
    kpiIds: string[]

}

export class UpdateResult extends PartialType(createResultto) { }

