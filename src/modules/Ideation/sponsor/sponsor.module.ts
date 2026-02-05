import { Module } from '@nestjs/common';
import { SponsorService } from './sponsor.service';
import { SponsorController } from './sponsor.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [SponsorController],
  providers: [SponsorService],
  imports: [PrismaModule],
})
export class SponsorModule {}
