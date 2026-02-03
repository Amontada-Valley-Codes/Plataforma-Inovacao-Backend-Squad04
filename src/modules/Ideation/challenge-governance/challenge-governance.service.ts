import { Injectable } from '@nestjs/common';
import { CreateChallengeGovernanceDto } from './dto/create-challenge-governance.dto';
import { UpdateChallengeGovernanceDto } from './dto/update-challenge-governance.dto';

@Injectable()
export class ChallengeGovernanceService {
  create(createChallengeGovernanceDto: CreateChallengeGovernanceDto) {
    return 'This action adds a new challengeGovernance';
  }

  findAll() {
    return `This action returns all challengeGovernance`;
  }

  findOne(id: number) {
    return `This action returns a #${id} challengeGovernance`;
  }

  update(id: number, updateChallengeGovernanceDto: UpdateChallengeGovernanceDto) {
    return `This action updates a #${id} challengeGovernance`;
  }

  remove(id: number) {
    return `This action removes a #${id} challengeGovernance`;
  }
}
