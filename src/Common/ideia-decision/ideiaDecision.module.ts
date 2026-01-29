import { Module } from '@nestjs/common';
import { IdeaDecisionService } from './ideiadecision.service';
import { IdeaDecisionController } from './ideiaDecision.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
  ],
  controllers: [IdeaDecisionController],
  providers: [
    IdeaDecisionService,
    PrismaService,
  ],
})
export class IdeaDecisionModule {}
