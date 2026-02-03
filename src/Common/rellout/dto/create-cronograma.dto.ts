import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateRolloutCronogramaDto {
  @ApiProperty({ example: 'Fase Piloto' })
  @IsString()
  @IsNotEmpty()
  fase: string;

  @ApiProperty({ example: '2026-03-01' })
  @IsDateString()
  dataInicio: string;

  @ApiProperty({ example: '2026-04-01' })
  @IsDateString()
  dataFim: string;
}
