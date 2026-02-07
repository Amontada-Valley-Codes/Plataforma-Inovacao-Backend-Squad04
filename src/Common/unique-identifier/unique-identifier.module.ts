import { Module } from '@nestjs/common';
import { UniqueIdentifierService } from './unique-identifier.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  providers: [UniqueIdentifierService],
  imports: [PrismaModule],
})
export class UniqueIdentifierModule {}
