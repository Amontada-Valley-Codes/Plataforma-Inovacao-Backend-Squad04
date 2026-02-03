import { PartialType } from '@nestjs/swagger';
import { CreateChallengeGovernanceDto } from './create-challenge-governance.dto';

export class UpdateChallengeGovernanceDto extends PartialType(CreateChallengeGovernanceDto) {}
