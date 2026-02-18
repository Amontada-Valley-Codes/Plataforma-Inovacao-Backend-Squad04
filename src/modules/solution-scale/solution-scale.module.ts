import { Module } from '@nestjs/common';
import { SolutionScaleService } from './solution-scale.service';
import { SolutionScaleController } from './solution-scale.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [SolutionScaleController],
  providers: [SolutionScaleService],
  imports: [PrismaModule],
})
export class SolutionScaleModule { }
