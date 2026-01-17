import { Module } from '@nestjs/common';
import { QuestionFormService } from './question_form.service';
import { QuestionFormController } from './question_form.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [QuestionFormController],
  providers: [QuestionFormService],
  imports: [PrismaModule],
})
export class QuestionFormModule {}
