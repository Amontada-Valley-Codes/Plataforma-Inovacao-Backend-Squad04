import { Module } from '@nestjs/common';
import { StatusReportService } from './status-report.service';
import { StatusReportController } from './status-report.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MailerService } from 'src/Common/mail/MailerService.service';

@Module({
  controllers: [StatusReportController],
  providers: [StatusReportService, MailerService],
  imports: [PrismaModule],
})
export class StatusReportModule { }
