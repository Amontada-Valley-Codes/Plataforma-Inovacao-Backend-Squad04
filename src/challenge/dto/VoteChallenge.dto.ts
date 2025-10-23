import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, Max } from 'class-validator';

export class CreateChallengeVoteDto {
  @ApiProperty({ description: 'Nota de 1 a 5 para alinhamento estratégico', minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  strategicAlignment: number;

  @ApiProperty({ description: 'Nota de 1 a 5 para potencial inovador', minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  innovativePotential: number;

  @ApiProperty({ description: 'Nota de 1 a 5 para relevância de negócio', minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  businessRelevance: number;
}
