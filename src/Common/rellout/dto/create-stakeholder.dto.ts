import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export enum PapelStakeholderDto {
  RESPONSAVEL = 'RESPONSAVEL',
  APOIO = 'APOIO',
  APROVADOR = 'APROVADOR',
}

export class CreateRolloutStakeholderDto {
  @ApiProperty({ example: 'Maria Silva' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ enum: PapelStakeholderDto })
  @IsEnum(PapelStakeholderDto)
  papel: PapelStakeholderDto;
}
