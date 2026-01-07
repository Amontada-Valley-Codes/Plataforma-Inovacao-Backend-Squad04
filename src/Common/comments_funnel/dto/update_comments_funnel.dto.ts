import { PartialType } from '@nestjs/swagger';
import { CreateCommentFunnelDto } from './create_comments_funnel.dto';


export class UpdateCommentFunnel extends PartialType(CreateCommentFunnelDto) {}