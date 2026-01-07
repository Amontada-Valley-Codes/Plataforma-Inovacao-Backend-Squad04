import { Module } from '@nestjs/common';
import { MatchController, } from './match.controller';
import { MatchService } from './match.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { StartupMatchController } from './startupMatch.controller';

@Module({
  controllers: [MatchController, StartupMatchController],
  providers: [MatchService, PrismaService]
})
export class MatchModule { }
