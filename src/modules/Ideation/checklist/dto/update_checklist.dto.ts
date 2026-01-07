import { PartialType } from '@nestjs/swagger';
import { CreateChecklistItemDto } from './create_checklist.dto';


export class UpdateChecklistDto extends PartialType(CreateChecklistItemDto) {}