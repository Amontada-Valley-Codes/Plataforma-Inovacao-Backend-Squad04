import { PartialType } from '@nestjs/swagger';
import { CreateCommentIdeia } from './create_ideia.dto';


export class UpdateCommentIdeia extends PartialType(CreateCommentIdeia) {}