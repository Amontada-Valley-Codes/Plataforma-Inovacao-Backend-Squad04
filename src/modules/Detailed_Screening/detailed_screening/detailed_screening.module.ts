import { Module } from '@nestjs/common';
import { DetailedScreeningService } from './detailed_screening.service';
import { DetailedScreeningController } from './detailed_screening.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { immersionDocumentService } from './immersion/Immersion.service';
import { CloudinaryServiceEvidence } from './types/evidence.service';
import { ConceptionDocumentService } from './conception/conception.service';
import { ConceptionDocumentController } from './conception/conception.controller';
import { immersionDocumentController } from './immersion/immersion.controller';

@Module({
  providers: [DetailedScreeningService, PrismaService, immersionDocumentService, CloudinaryServiceEvidence, ConceptionDocumentService],
  controllers: [DetailedScreeningController, ConceptionDocumentController,immersionDocumentController],
  exports: [CloudinaryServiceEvidence]
})
export class DetailedScreeningModule { }
