import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';

export class VoteChallengeDto {
  @ApiProperty({ example: 4, description: 'Nota de 1 a 5 para alinhamento estratégico' })
  @IsInt()
  @Min(1)
  @Max(5)
  strategicAlignment: number;

  @ApiProperty({ example: 5, description: 'Nota de 1 a 5 para potencial de inovação' })
  @IsInt()
  @Min(1)
  @Max(5)
  innovativePotential: number;

  @ApiProperty({ example: 3, description: 'Nota de 1 a 5 para relevância de negócio' })
  @IsInt()
  @Min(1)
  @Max(5)
  businessRelevance: number;
}
