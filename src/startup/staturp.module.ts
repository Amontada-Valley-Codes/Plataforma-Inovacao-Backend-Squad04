import { Controller, Module } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { StartupController } from './startup.controller';

@Module({
    imports:[PrismaModule],
  providers: [ServiceStartup, PrismaService],
  controllers: [StartupController]
})
export class startupModule {}
