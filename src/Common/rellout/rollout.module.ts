import { Module } from '@nestjs/common';
import { RolloutController } from './rollout.controller';
import { RolloutService } from './rollout.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [RolloutController],
  providers: [RolloutService, PrismaService],
})
export class RolloutModule {}
