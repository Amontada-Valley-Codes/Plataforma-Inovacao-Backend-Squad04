import { Module } from '@nestjs/common';
import { CommentsFunnelController } from './comments_funnel.controller';
import { CommentsFunnelService } from './comments_funnel.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [CommentsFunnelController],
  providers: [CommentsFunnelService,PrismaService]
})
export class CommentsFunnelModule {}
