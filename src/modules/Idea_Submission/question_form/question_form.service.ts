import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateQuestionFormDto } from './dto/create-question_form.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ReorderQuestionsDto } from './dto/reorder_question_form.dto';

@Injectable()
export class QuestionFormService {
  constructor(private prisma: PrismaService) { }

  async create(id: string, data: CreateQuestionFormDto) {

    // Busca a última ordem dessa versão
    const lastQuestion = await this.prisma.questionForm.findFirst({
<<<<<<< HEAD
      where: { versionId: id },
=======
      where: { id },
>>>>>>> fe80928fc560ac164c36d25cffbb73a81bce8d43
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    // Próxima ordem
    const nextOrder = lastQuestion ? lastQuestion.order + 1 : 1;

    // Cria a questão
    return this.prisma.questionForm.create({
      data: {
        ...data,
        versionId: id,
        order: nextOrder,
      },
    });
  }

  async findByVersion(versionId: string) {
    return await this.prisma.questionForm.findMany({
      where: { versionId },
      orderBy: { order: 'asc' },
    });
  }

  async update(id: string, data: Partial<CreateQuestionFormDto>) {
    return await this.prisma.questionForm.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    await this.prisma.$transaction(async (tx) => {
      // Busca a questão
      const question = await tx.questionForm.findUnique({
        where: { id },
        select: {
          id: true,
          versionId: true,
          order: true,
        },
      });

      if (!question) {
        throw new NotFoundException('Questão não encontrada');
      }

      const { versionId, order } = question;

      // Deleta a questão
      await tx.questionForm.delete({
        where: { id },
      });

      // Busca as questões que vêm depois
      const questionsToReorder = await tx.questionForm.findMany({
        where: {
          versionId,
          order: { gt: order },
        },
        orderBy: { order: 'asc' },
        select: { id: true },
      });

      if (!questionsToReorder.length) return;

      // Descobre um baseOrder seguro
      const maxOrder = await tx.questionForm.aggregate({
        where: { versionId },
        _max: { order: true },
      });

      const baseOrder = (maxOrder._max.order ?? 0) + 1000;

      // Move para faixa temporária
      await Promise.all(
        questionsToReorder.map((q, index) =>
          tx.questionForm.update({
            where: { id: q.id },
            data: { order: baseOrder + index },
          }),
        ),
      );

      // Aplica a ordem correta (fecha o buraco)
      await Promise.all(
        questionsToReorder.map((q, index) =>
          tx.questionForm.update({
            where: { id: q.id },
            data: { order: order + index },
          }),
        ),
      );
    });

    return { message: 'Questão removida e ordem ajustada com sucesso' };
  }


  async reorderQuestions(dto: ReorderQuestionsDto) {
    const { versionId, questionIds } = dto;

    const questions = await this.prisma.questionForm.findMany({
      where: {
        id: { in: questionIds },
        versionId,
      },
      select: { id: true },
    });

    if (questions.length !== questionIds.length) {
      throw new BadRequestException(
        'Uma ou mais questões não pertencem a esta versão',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      // Descobre o maior order atual da versão
      const maxOrder = await tx.questionForm.aggregate({
        where: { versionId },
        _max: { order: true },
      });

      const baseOrder = (maxOrder._max.order ?? 0) + 1000;

      // Move para uma faixa temporária segura
      await Promise.all(
        questionIds.map((id, index) =>
          tx.questionForm.update({
            where: { id },
            data: { order: baseOrder + index },
          }),
        ),
      );

      // Aplica a ordem final correta
      await Promise.all(
        questionIds.map((id, index) =>
          tx.questionForm.update({
            where: { id },
            data: { order: index + 1 },
          }),
        ),
      );
    });

    return { message: 'Questões reordenadas com sucesso' };
  }


}
