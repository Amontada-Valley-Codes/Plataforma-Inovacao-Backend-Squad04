import { IsObject } from 'class-validator';

export class ImpactEvaluationDto {
  @IsObject()
  impactEvaluation: {
    effort: number;
    impact: number;
    description?: string;
  };
}
