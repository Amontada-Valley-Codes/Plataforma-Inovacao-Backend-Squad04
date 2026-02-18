import { PartialType } from '@nestjs/swagger';
import { CreateSolutionScaleDto } from './create-solution-scale.dto';

export class UpdateSolutionScaleDto extends PartialType(CreateSolutionScaleDto) {}
