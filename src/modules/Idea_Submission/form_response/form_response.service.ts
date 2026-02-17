import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateFormResponseDto } from './dto/create-form_response.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FormResponseService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFormResponseDto) {
    if (!dto.challengeFormId) {
      throw new BadRequestException('challengeFormId é obrigatório');
    }

    if (!dto.answers || dto.answers.length === 0) {
      throw new BadRequestException('É necessário enviar ao menos uma resposta');
    }

    const formExists = await this.prisma.challengeForm.findUnique({
      where: { id: dto.challengeFormId },
    });

    if (!formExists) {
      throw new NotFoundException('Formulário do desafio não encontrado');
    }

    const answersData = dto.answers.map(answer => {
      if (!answer.questionId || answer.value === undefined) {
        throw new BadRequestException(
          'Todas as respostas devem conter questionId e value',
        );
      }

      return {
        questionId: answer.questionId,
        value: answer.value,
      };
    });

    return this.prisma.formResponse.create({
      data: {
        challengeFormId: dto.challengeFormId,
        answers: {
          create: answersData,
        },
      },
      include: {
        answers: true,
      },
    });
  }

  async findByChallengeForm(challengeFormId: string) {
    if (!challengeFormId) {
      throw new BadRequestException('challengeFormId é obrigatório');
    }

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
