import { IsBoolean, IsNumber, IsObject, IsOptional } from 'class-validator';

export class IceScoreDto {
  @IsObject()
  ice: {
    impact: number;
    confidence: number;
    ease: number;
  };

  @IsObject()
  weights: {
    impact: number;
    confidence: number;
    ease: number;
  };

  @IsNumber()
  cutoff: number;

  @IsOptional()
  @IsBoolean()
  committeeOverride?: boolean;

  @IsOptional()
  @IsNumber()
  manualScore?: number;
}
