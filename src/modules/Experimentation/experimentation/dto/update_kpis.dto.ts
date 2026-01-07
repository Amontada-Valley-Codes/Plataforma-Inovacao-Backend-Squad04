import { PartialType } from '@nestjs/swagger';
import { CreateKpisDto } from './create_kpis.dto';

export class UpdateKpisDto extends PartialType(CreateKpisDto) { }