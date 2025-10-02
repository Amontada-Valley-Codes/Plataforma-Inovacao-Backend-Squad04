import { Module } from '@nestjs/common';
import { IdeiaService } from './ideia.service';
import { IdeiaController } from './ideia.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [IdeiaService,PrismaService],
  controllers: [IdeiaController]
})
export class IdeiaModule {}
