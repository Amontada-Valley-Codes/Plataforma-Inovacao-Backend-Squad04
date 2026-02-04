import { Module } from '@nestjs/common';
import { ExperimentationService } from './experimentation.service';
import { ExperimentationController } from './experimentation.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { PocController } from './poc/poc.controller';
import { PocService } from './poc/poc.service';
import { ResultService } from './results/result.service';
import { ResultController } from './results/result.controller';

@Module({
  providers: [ExperimentationService, PrismaService, PocService, ResultService],
  controllers: [ExperimentationController, PocController, ResultController]
})
export class ExperimentationModule { }
