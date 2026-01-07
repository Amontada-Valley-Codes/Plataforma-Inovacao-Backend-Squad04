import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateChecklistItemDto {
    @ApiProperty({
        example: 'Fazer nova implementação.',
        description: 'Um nova checklist.',
    })
    @IsString()
    @IsNotEmpty()
    text: string;

    @IsBoolean()
    @IsOptional()
    completed?: boolean;
}