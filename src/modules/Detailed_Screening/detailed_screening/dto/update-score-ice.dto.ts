import { IsInt, Min, Max } from 'class-validator';

export class UpdateIceScoreDto {
  @IsInt() @Min(1) @Max(5)
  impactScore: number; //

  @IsInt() @Min(1) @Max(5)
  confidenceScore: number; //

  @IsInt() @Min(1) @Max(5)
  easeScore: number; //
}