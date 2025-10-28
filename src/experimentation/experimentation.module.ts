import { Module } from '@nestjs/common';
import { ExperimentationService } from './experimentation.service';
import { ExperimentationController } from './experimentation.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { KpisController } from './kpis.controller';

@Module({
  providers: [ExperimentationService, PrismaService],
  controllers: [ExperimentationController,KpisController]
})
export class ExperimentationModule {}
