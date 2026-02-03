import { Module } from '@nestjs/common';
import { ChallengeGovernanceService } from './challenge-governance.service';
import { ChallengeGovernanceController } from './challenge-governance.controller';

@Module({
  controllers: [ChallengeGovernanceController],
  providers: [ChallengeGovernanceService],
})
export class ChallengeGovernanceModule {}
