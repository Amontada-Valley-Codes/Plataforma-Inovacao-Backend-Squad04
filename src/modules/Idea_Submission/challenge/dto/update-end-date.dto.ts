import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty } from 'class-validator';

export class UpdateEndDateDto {
  @ApiProperty({
    description: 'Data final do desafio (ISO 8601)',
    example: '2026-03-01T23:59:59.000Z',
  })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;
}
