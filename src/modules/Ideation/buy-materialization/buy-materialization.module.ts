import { Module } from '@nestjs/common';
import { BuyMaterializationService } from './buy-materialization.service';
import { BuyMaterializationController } from './buy-materialization.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [BuyMaterializationController],
  providers: [BuyMaterializationService],
  imports: [PrismaModule],
})
export class BuyMaterializationModule {}
