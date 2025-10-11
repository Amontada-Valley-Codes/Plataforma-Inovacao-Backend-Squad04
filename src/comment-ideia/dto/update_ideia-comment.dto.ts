import { PartialType } from '@nestjs/swagger';
import { CreateCommentIdeia } from './create_ideia-comment.dto';


export class UpdateCommentIdeia extends PartialType(CreateCommentIdeia) {}