import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateStatusReportDto {
    @ApiProperty({
        description: 'Resumo dos avanços realizados durante a semana',
        example: 'Implementação do módulo de autenticação e ajustes no schema Prisma',
    })
    @IsString()
    advances_of_the_Week: string;

    @ApiProperty({
        description: 'Problemas ou impedimentos encontrados durante a semana',
        example: 'Conflito de merge no schema.prisma e erro de tipagem no DTO',
    })
    @IsString()
    problemsFound: string;

    @ApiProperty({
        description: 'Próximos passos planejados para a próxima semana',
        example: 'Finalizar testes unitários e documentar endpoints no Swagger',
    })
    @IsString()
    nextSteps: string;

    // @ApiProperty({
    //     description: 'ID do desafio relacionado ao status report',
    //     example: 'f333f169-4d32-4058-bfc4-545d0fb4d2d9',
    // })
    // @IsString()
    // challengeId: string;
}

