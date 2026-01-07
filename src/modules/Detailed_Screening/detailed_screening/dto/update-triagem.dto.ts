import { PartialType } from '@nestjs/swagger';
import { CreateTriagemDto } from './create_triagem.dto';

export class UpdateTriagemDto extends PartialType(CreateTriagemDto) { }
