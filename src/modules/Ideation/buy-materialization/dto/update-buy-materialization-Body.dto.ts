import { PartialType } from '@nestjs/swagger';
import { CreateBuyMaterializationBodyDto } from './create-buy-materialization-body.dto';

export class UpdateBuyMaterializationBodyDto extends PartialType(
    CreateBuyMaterializationBodyDto,
) { }
