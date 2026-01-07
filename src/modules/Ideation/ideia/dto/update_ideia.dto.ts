import { PartialType } from '@nestjs/swagger';
import { CreateIdeiaDto } from './create_ideia.dto';


export class UpdateIdeiaDto extends PartialType(CreateIdeiaDto) {}