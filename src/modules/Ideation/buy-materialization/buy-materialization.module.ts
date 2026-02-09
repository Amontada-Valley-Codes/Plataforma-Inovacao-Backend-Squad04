import { Module } from '@nestjs/common';
import { BuyMaterializationService } from './buy-materialization.service';
import { BuyMaterializationController } from './buy-materialization.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CloudinaryServiceEvidence } from 'src/modules/Detailed_Screening/detailed_screening/types/evidence.service';

@Module({
  controllers: [BuyMaterializationController],
  providers: [BuyMaterializationService, CloudinaryServiceEvidence],
  imports: [PrismaModule],
})
export class BuyMaterializationModule { }
