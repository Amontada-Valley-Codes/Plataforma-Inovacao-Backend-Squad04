import { Module } from '@nestjs/common';
import { PreScreeningService } from './pre_screening.service';
import { PreScreeningController } from './pre_screening.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MailerService } from 'src/Common/mail/MailerService.service';

@Module({
  controllers: [PreScreeningController],
  providers: [PreScreeningService, MailerService],
  imports: [PrismaModule],
})
export class PreScreeningModule {}
