import { Module } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { ChallengeController } from './challenge.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailerService } from 'src/Common/mail/MailerService.service';
import { UniqueIdentifierService } from 'src/Common/unique-identifier/unique-identifier.service';

@Module({
  providers: [ChallengeService, PrismaService, MailerService, UniqueIdentifierService],
  controllers: [ChallengeController],
  exports:[ChallengeService]
})
export class ChallengeModule { }

