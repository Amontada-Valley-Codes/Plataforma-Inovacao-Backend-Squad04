import { Module } from '@nestjs/common';
import { ChecklistService } from './checklist.service';
import { ChecklistController } from './checklist.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [ChecklistService,PrismaService],
  controllers: [ChecklistController]
})
export class ChecklistModule {}
