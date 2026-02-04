import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class SelectionCriteriaDto {
  @ApiProperty({
    description: 'Nome do critério de seleção',
    example: 'Experiência no setor',
  })
  @IsString()
  @IsNotEmpty()
  criterio: string;

  @ApiProperty({
    description: 'Peso do critério',
    example: 3,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  peso: number;
}
