import { PartialType } from '@nestjs/swagger';
import { CreateStartupDto } from './create_startup';

export class UpdateStartupDto extends PartialType(CreateStartupDto) {}