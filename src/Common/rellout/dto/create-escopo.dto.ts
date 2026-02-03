import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateRolloutEscopoDto {
  @ApiProperty({
    example: 'A escala será realizada em todas as unidades...',
    maxLength: 2000,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  escopo: string;
}
