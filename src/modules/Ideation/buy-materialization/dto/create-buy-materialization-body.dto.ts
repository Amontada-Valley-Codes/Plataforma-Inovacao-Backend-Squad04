import { ApiProperty } from '@nestjs/swagger';
import {
    IsArray,
    IsNotEmpty,
    IsString,
    MaxLength,
    ArrayMinSize,
} from 'class-validator';

export class CreateBuyMaterializationBodyDto {
    @ApiProperty({
        description: 'Problema central que o edital busca resolver',
        example:
            'Como podemos reduzir o tempo médio dos processos de compras públicas da prefeitura, mantendo a conformidade legal e aumentando a transparência?'
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(2000)
    hmwProblem: string;

    @ApiProperty({
        description: 'Critérios utilizados para avaliação das propostas',
        example: [
            'Conformidade com a Lei 14.133/2021',
            'Viabilidade técnica de implementação em até 6 meses',
            'Redução de custos operacionais',
            'Facilidade de integração com sistemas existentes',
            'Impacto na transparência pública',
        ],
        type: [String],
    })
    @IsArray()
    @ArrayMinSize(1)
    @IsString({ each: true })
    selectionCriteria: string[];

    @ApiProperty({
        description: 'Regras e condições gerais do desafio',
        example:
            'As propostas deverão ser submetidas exclusivamente pela plataforma até o dia 30/03/2026. Os projetos selecionados participarão de uma fase piloto com duração de até 90 dias. O não cumprimento dos prazos ou requisitos legais resultará em desclassificação automática.'
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(2000)
    challengeRules: string;

    @ApiProperty({
        description: 'Arquivo PDF do edital',
        type: 'string',
        format: 'binary',
    })
    edital: any;
}
