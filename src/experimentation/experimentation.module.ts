import { Module } from '@nestjs/common';
import { ExperimentationService } from './experimentation.service';
import { ExperimentationController } from './experimentation.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [ExperimentationService, PrismaService],
  controllers: [ExperimentationController]
})
export class ExperimentationModule {}
