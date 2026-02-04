import { Module } from '@nestjs/common';
import { MvpCanvasService } from './mvp_canvas.service';
import { MvpCanvasController } from './mvp_canvas.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [MvpCanvasController],
  providers: [MvpCanvasService],
  imports: [PrismaModule],
})
export class MvpCanvasModule {}
