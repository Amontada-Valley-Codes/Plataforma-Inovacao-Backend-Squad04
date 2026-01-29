import { IsEnum } from 'class-validator';
import { InitiativeVisibility } from '@prisma/client';

export class VisibilityDto {
  @IsEnum(InitiativeVisibility)
  visibility: InitiativeVisibility;
}
