import { Module } from '@nestjs/common';
import { FormResponseService } from './form_response.service';
import { FormResponseController } from './form_response.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [FormResponseController],
  providers: [FormResponseService],
  imports: [PrismaModule],
})
export class FormResponseModule {}
