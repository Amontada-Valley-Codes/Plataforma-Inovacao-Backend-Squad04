import { Module } from '@nestjs/common';
import { OnePageController } from './one-page.controller';
import { OnePageService } from './one-page.service';
import { PrismaService } from 'src/prisma/prisma.service'; 

@Module({
  controllers: [OnePageController],
  providers: [OnePageService, PrismaService],
})
export class OnePageModule {}
