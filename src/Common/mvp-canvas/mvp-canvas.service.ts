import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MvpCanvasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ideiaId: string, data: {
    publicoAlvo: string;
    propostaValor: string;
    funcionalidades: string;
    kpis: any;
    recursos: any;
    alteradoPor: string;
  }) {
    return this.prisma.mvpCanvas.create({
      data: {
        ideiaId,
        publicoAlvo: data.publicoAlvo,
        propostaValor: data.propostaValor,
        funcionalidades: data.funcionalidades,
        kpis: data.kpis,
        recursos: data.recursos,
        history: {
          create: [
            {
              campo: 'create',
              valorNovo: data,
              alteradoPor: data.alteradoPor,
            },
          ],
        },
      },
    });
  }

  async findByIdeia(ideiaId: string) {
    const canvas = await this.prisma.mvpCanvas.findUnique({
      where: { ideiaId },
      include: { history: true },
    });

    if (!canvas) {
      throw new NotFoundException('MVP Canvas não encontrado');
    }

    return canvas;
  }

  async update(
    ideiaId: string,
    data: Partial<{
      publicoAlvo: string;
      propostaValor: string;
      funcionalidades: string;
      kpis: any;
      recursos: any;
      alteradoPor: string;
    }>,
  ) {
    const canvas = await this.prisma.mvpCanvas.findUnique({
      where: { ideiaId },
    });

    if (!canvas) {
      throw new NotFoundException('MVP Canvas não encontrado');
    }

    const historyEntries = Object.entries(data)
      .filter(([key]) => key !== 'alteradoPor')
      .map(([campo, valorNovo]) => ({
        campo,
        valorAntigo: (canvas as any)[campo],
        valorNovo,
        alteradoPor: data.alteradoPor!,
      }));

    return this.prisma.mvpCanvas.update({
      where: { ideiaId },
      data: {
        ...data,
        history: {
          create: historyEntries,
        },
      },
    });
  }
}
