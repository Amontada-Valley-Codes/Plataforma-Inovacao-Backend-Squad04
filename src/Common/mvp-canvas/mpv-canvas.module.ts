import { Module } from '@nestjs/common';
import { MvpCanvasService } from './mvp-canvas.service';
import { MvpCanvasController } from './mvp-canvas.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [MvpCanvasController],
  providers: [MvpCanvasService, PrismaService],
})
export class MvpCanvasModule {}
