import { Module } from '@nestjs/common';
import { FormTemplateVersionService } from './form-template-version.service';
import { FormTemplateVersionController } from './form-template-version.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [FormTemplateVersionController],
  providers: [FormTemplateVersionService],
  imports: [PrismaModule],
})
export class FormTemplateVersionModule {}
