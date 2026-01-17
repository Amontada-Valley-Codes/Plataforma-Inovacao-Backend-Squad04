import { Injectable } from '@nestjs/common';
import { CreateFormResponseDto } from './dto/create-form_response.dto';
import { UpdateFormResponseDto } from './dto/update-form_response.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FormResponseService {
  constructor(private prisma: PrismaService) { }

  async create(formId: string, dto: CreateFormResponseDto) {
    return this.prisma.formResponse.create({
      data: {
        formId,
        answers: {
          create: dto.answers.map(a => ({
            questionId: a.questionId,
            value: a.value,
          })),
        },
      },
      include: {
        answers: true,
      },
    });
  }

  async listByForm(formId: string) {
    return this.prisma.formResponse.findMany({
      where: { formId },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });
  }
}

