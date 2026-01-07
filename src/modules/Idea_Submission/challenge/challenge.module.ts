import { Module } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { ChallengeController } from './challenge.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailerService } from 'src/Common/mail/MailerService.service';

@Module({
  providers: [ChallengeService, PrismaService,MailerService],
  controllers: [ChallengeController]
})
export class ChallengeModule {}

