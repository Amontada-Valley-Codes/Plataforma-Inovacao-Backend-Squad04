import { PartialType } from '@nestjs/mapped-types';
import { CreateQuestionFormDto } from './create-question_form.dto';

export class UpdateQuestionFormDto extends PartialType(CreateQuestionFormDto) {}
