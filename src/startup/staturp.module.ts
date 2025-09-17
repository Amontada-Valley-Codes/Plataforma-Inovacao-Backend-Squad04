import { Controller, Module } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { startupController } from './startup.controller';

@Module({
    imports:[PrismaModule],
  providers: [ServiceStartup],
  controllers: [startupController]
})
export class startupModule {}
