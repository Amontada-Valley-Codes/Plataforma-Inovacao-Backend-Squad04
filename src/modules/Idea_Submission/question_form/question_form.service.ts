import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateQuestionFormDto } from './dto/create-question_form.dto';
import { UpdateQuestionFormDto } from './dto/update-question_form.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ReorderQuestionFormDto } from './dto/reorder_question_form.dto';

@Injectable()
export class QuestionFormService {
  constructor(private prisma: PrismaService) { }

  async create(formId: string, dto: CreateQuestionFormDto) {
    return this.prisma.$transaction(async (tx) => {
      // 🔒 Busca a última pergunta dentro da transação
      const lastQuestion = await tx.questionForm.findFirst({
        where: { formId },
        orderBy: { order: 'desc' },
        select: { order: true },
      });

      const nextOrder = lastQuestion ? lastQuestion.order + 1 : 1;

      return tx.questionForm.create({
        data: {
          title: dto.title,
          type: dto.type,
          required: dto.required ?? false,
          options: dto.options,
          formId,
          order: nextOrder,
        },
      });
    });
  }


  async update(id: string, dto: UpdateQuestionFormDto) {
    return this.prisma.questionForm.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1️⃣ Busca a questão que será apagada
      const question = await tx.questionForm.findUnique({
        where: { id },
        select: {
          id: true,
          formId: true,
          order: true,
        },
      });

      if (!question) {
        throw new NotFoundException('Questão não encontrada');
      }

      // 2️⃣ Apaga a questão
      await tx.questionForm.delete({
        where: { id },
      });

      // 3️⃣ Reordena as próximas
      await tx.questionForm.updateMany({
        where: {
          formId: question.formId,
          order: {
            gt: question.order,
          },
        },
        data: {
          order: {
            decrement: 1,
          },
        },
      });

      return { success: true };
    });
  }

  async reorder(formId: string, dto: ReorderQuestionFormDto) {
    const { orders } = dto;

    return this.prisma.$transaction(async (tx) => {
      // 1️⃣ Valida se todas as questões pertencem ao formulário
      const questions = await tx.questionForm.findMany({
        where: {
          id: { in: orders.map((o) => o.id) },
          formId,
        },
        select: { id: true },
      });

      if (questions.length !== orders.length) {
        throw new BadRequestException(
          'Uma ou mais questões não pertencem a este formulário',
        );
      }

      // 2️⃣ Atualiza a ordem (uma a uma para evitar conflito de índice único)
      for (const item of orders) {
        await tx.questionForm.update({
          where: { id: item.id },
          data: { order: item.order },
        });
      }

      return { success: true };
    });

  }
}
