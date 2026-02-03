import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ChallengeGovernanceService } from './challenge-governance.service';
import { CreateChallengeGovernanceDto } from './dto/create-challenge-governance.dto';
import { UpdateChallengeGovernanceDto } from './dto/update-challenge-governance.dto';

@Controller('challenge-governance')
export class ChallengeGovernanceController {
  constructor(private readonly challengeGovernanceService: ChallengeGovernanceService) {}

  @Post()
  create(@Body() createChallengeGovernanceDto: CreateChallengeGovernanceDto) {
    return this.challengeGovernanceService.create(createChallengeGovernanceDto);
  }

  @Get()
  findAll() {
    return this.challengeGovernanceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.challengeGovernanceService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateChallengeGovernanceDto: UpdateChallengeGovernanceDto) {
    return this.challengeGovernanceService.update(+id, updateChallengeGovernanceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.challengeGovernanceService.remove(+id);
  }
}
