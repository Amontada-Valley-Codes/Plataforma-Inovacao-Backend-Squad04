import { Module } from '@nestjs/common';
import { StrategicObjectivesService } from './strategic_objectives.service';
import { StrategicObjectivesController } from './strategic_objectives.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  providers: [StrategicObjectivesService],
  controllers: [StrategicObjectivesController],
  imports: [PrismaModule],
})
export class StrategicObjectivesModule {}
