import { Module } from '@nestjs/common';
import { FormTemplateService } from './form-template.service';
import { FormTemplateController } from './form-template.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [FormTemplateController],
  providers: [FormTemplateService],
  imports: [PrismaModule],
})
export class FormTemplateModule {}
