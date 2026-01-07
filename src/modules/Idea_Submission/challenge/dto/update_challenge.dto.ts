import { PartialType } from '@nestjs/swagger';
import { createChallengeDto } from './create_challenge.dto';

export class UpdateChallengeDto extends PartialType(createChallengeDto) {}
