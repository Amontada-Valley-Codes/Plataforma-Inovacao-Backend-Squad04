import { PartialType } from '@nestjs/mapped-types';
import { CreateFormTemplateVersionDto } from './create-form-template-version.dto';

export class UpdateFormTemplateVersionDto extends PartialType(CreateFormTemplateVersionDto) {}
