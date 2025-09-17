import { PartialType } from '@nestjs/swagger';
import { CreateEnterpriseDto } from './create_enterprise.dto';

export class UpdateEnterpriseDto extends PartialType(CreateEnterpriseDto) { }