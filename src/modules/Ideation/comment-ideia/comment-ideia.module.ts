import { Module } from '@nestjs/common';
import { CommentIdeiaService } from './comment-ideia.service';
import { CommentIdeiaController } from './comment-ideia.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [CommentIdeiaService, PrismaService],
  controllers: [CommentIdeiaController]
})
export class CommentIdeiaModule {}
