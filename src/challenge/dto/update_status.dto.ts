import { IsEnum } from 'class-validator';
import { statusChallenge } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStatusDto {
    @ApiProperty({
        example: 'GERACAO',
        enum: statusChallenge,
        description: 'A visibilidade do desafio (PÚBLICO ou INTERNO).',
    })
    @IsEnum(statusChallenge)
    status: statusChallenge;
}