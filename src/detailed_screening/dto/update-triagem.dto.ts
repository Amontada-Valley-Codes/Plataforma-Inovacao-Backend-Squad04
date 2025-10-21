import { PartialType } from '@nestjs/mapped-types';
import { CreateTriagemDto } from './create_triagem.dto';

export class UpdateTriagemDto extends PartialType(CreateTriagemDto) {}
