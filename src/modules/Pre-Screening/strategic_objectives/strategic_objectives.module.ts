import { Module } from '@nestjs/common';
import { StrategicObjectivesService } from './strategic_objectives.service';
import { StrategicObjectivesController } from './strategic_objectives.controller';

@Module({
  providers: [StrategicObjectivesService],
  controllers: [StrategicObjectivesController]
})
export class StrategicObjectivesModule {}
