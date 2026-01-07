import { PartialType } from '@nestjs/swagger';
import { CreatePreScreeningDto } from './create-pre_screening.dto';

export class UpdatePreScreeningDto extends PartialType(CreatePreScreeningDto) {}
