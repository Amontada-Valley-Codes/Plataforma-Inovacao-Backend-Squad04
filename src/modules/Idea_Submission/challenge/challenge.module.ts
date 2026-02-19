import { Module } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { ChallengeController } from './challenge.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailerService } from 'src/Common/mail/MailerService.service';
import { UniqueIdentifierService } from 'src/Common/unique-identifier/unique-identifier.service';
import { ChallengeFunnelService } from './challenge-funnel.service';

@Module({
  providers: [ChallengeService, PrismaService, MailerService, UniqueIdentifierService, ChallengeFunnelService],
  controllers: [ChallengeController],
  exports:[ChallengeService]
})
export class ChallengeModule { }

