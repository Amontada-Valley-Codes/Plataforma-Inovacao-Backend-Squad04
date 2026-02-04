import { PartialType } from '@nestjs/swagger';
import { CreateBuyMaterializationDto } from './create-buy-materialization.dto';

export class UpdateBuyMaterializationDto extends PartialType(CreateBuyMaterializationDto) {}
