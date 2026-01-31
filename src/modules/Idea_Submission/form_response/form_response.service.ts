import { Injectable } from '@nestjs/common';
import { CreateFormResponseDto } from './dto/create-form_response.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FormResponseService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFormResponseDto) {
    return this.prisma.formResponse.create({
      data: {
        challengeFormId: dto.challengeFormId,
        answers: {
          create: dto.answers.map(answer => ({
            questionId: answer.questionId,
            value: answer.value,
          })),
        },
      },
      include: {
        answers: true,
      },
    });
  }

  findByChallengeForm(challengeFormId: string) {
    return this.prisma.formResponse.findMany({
      where: { challengeFormId },
      include: {
        answers: {
          include: { question: true },
        },
      },
    });
  }
}


