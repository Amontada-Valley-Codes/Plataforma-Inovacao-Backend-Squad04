import { Module } from '@nestjs/common';
import { PdfService } from './report.service';
import { PdfController } from './report.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [PdfController],
  providers: [PdfService],
  imports: [PrismaModule]
})
export class ReportModule {}
