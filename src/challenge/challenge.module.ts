import { Module } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { ChallengeController } from './challenge.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [ChallengeService, PrismaService],
  controllers: [ChallengeController]
})
export class ChallengeModule {}

