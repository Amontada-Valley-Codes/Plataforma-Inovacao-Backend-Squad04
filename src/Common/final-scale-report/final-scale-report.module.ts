import { Module } from '@nestjs/common';
import { FinalScaleReportService } from './final-scale-report.service';
import { FinalScaleReportController } from './final-scale-report.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [FinalScaleReportController],
  providers: [FinalScaleReportService],
})
export class FinalScaleReportModule {}
