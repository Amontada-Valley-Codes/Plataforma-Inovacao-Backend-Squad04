import { IsEnum } from 'class-validator';
import { ChallengeStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStatusDto {
    @ApiProperty({
        example: 'GENERATION',
        enum: ChallengeStatus,
        description: 'A visibilidade do desafio (PÚBLICO ou INTERNO).',
    })
    @IsEnum(ChallengeStatus)
    status: ChallengeStatus;
}