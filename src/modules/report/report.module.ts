import { Module } from '@nestjs/common';
import { PdfService } from './report.service';
import { PdfController } from './report.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ChallengeModule } from '../Idea_Submission/challenge/challenge.module';
import { DetailedScreeningModule } from '../Detailed_Screening/detailed_screening/detailed_screening.module';

@Module({
  controllers: [PdfController],
  providers: [PdfService],
  imports: [PrismaModule, ChallengeModule, DetailedScreeningModule]
})
export class ReportModule {}
