import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateMatchDto {
    @ApiPropertyOptional({
        description: 'Descrição detalhada da solução proposta pela startup para o desafio.',
        example:
            'Nossa solução utiliza IA para otimizar a roteirização de entregas, reduzindo custos e tempo em até 25%.',
    })
    @IsString()
    description_solution?: string;

    @ApiPropertyOptional({
        description:
            'Experiências e cases relevantes da startup que comprovam a capacidade de resolver o desafio.',
        example:
            'A startup já desenvolveu soluções logísticas para grandes redes de varejo e participou de programas de aceleração da Endeavor.',
    })
    @IsString()
    relevant_experiences?: string;
}