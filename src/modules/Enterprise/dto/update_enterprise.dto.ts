import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateEnterpriseDto } from './create_enterprise.dto';

export class UpdateEnterpriseDto extends PartialType(
  OmitType(CreateEnterpriseDto,['gestorEmail','name','cnpj','status'] as const),){}