import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class CreateTriagemVotoDto {
    @ApiProperty({ description: 'Viabilidade técnica (1 a 5)', example: 4 })
    @IsInt() viabilidade_tecnica: number;

    @ApiProperty({ description: 'Impacto financeiro (1 a 5)', example: 5 })
    @IsInt() impacto_financeiro: number;

    @ApiProperty({ description: 'Aderência estratégica (1 a 5)', example: 4 })
    @IsInt() aderencia_estrategica: number;

    @ApiProperty({ description: 'Risco (1 a 5)', example: 2 })
    @IsInt() risco: number;

}
