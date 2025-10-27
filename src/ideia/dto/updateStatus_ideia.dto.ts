import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { statusIdeia } from '@prisma/client';

export class updateStatusIdeia {
    @ApiProperty({ enum: statusIdeia, description: 'Decisão sobre a ideia' })
    @IsEnum(statusIdeia)
    status: statusIdeia
}