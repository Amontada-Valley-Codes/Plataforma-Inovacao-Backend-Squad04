import { PartialType } from '@nestjs/swagger';
import { CreateExperimentationDto } from './create_experimentation.dto';

export class UpdateExperimentationDto extends PartialType(CreateExperimentationDto) {}
