import { ApiProperty } from "@nestjs/swagger";
import { StrategicRelevance } from "@prisma/client";
import { IsEnum, IsOptional, IsString, Max, MaxLength } from "class-validator";

export class CreatePreScreeningDto {
    @ApiProperty({
        example: 'O desafio está alinhado ao plano estratégico da empresa, contribuindo para a melhoria de processos internos e aumento da eficiência operacional.',
        description: 'Justificativa de alinhamento estratégico, descrevendo como o desafio se relaciona com os objetivos estratégicos da organização.',
        maxLength: 1000,
    })
    @IsString()
    @MaxLength(1000)
    alignmentJustification: string;

    @ApiProperty({
        example: 'HIGH',
        description: 'Classificação da relevância estratégica do desafio dentro do contexto organizacional.',
        enum: StrategicRelevance,
    })
    @IsEnum(StrategicRelevance)
    strategicRelevance: StrategicRelevance;

    @ApiProperty({
        example: 'Sugere-se aprofundar a análise junto ao comitê de inovação antes do avanço para a próxima etapa.',
        description: 'Observações adicionais da etapa de pré-triagem. Campo opcional.',
        maxLength: 800,
        required: false,
    })
    @IsOptional()
    @IsString()
    @MaxLength(800)
    notes?: string;
}

