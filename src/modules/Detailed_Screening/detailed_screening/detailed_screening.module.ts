import { Module } from '@nestjs/common';
import { DetailedScreeningService } from './detailed_screening.service';
import { DetailedScreeningController } from './detailed_screening.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [DetailedScreeningService,PrismaService],
  controllers: [DetailedScreeningController]
})
export class DetailedScreeningModule {}
