import { Module } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { EnterpriseController } from './enterprise.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [EnterpriseService, PrismaService],
  controllers: [EnterpriseController]
})
export class EnterpriseModule {}
