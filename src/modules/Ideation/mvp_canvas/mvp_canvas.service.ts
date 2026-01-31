import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMvpCanvasDto } from './dto/create-mvp_canva.dto';
import { UpdateMvpCanvaDto } from './dto/update-mvp_canva.dto';

@Injectable()
export class MvpCanvasService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateMvpCanvasDto) {
    return this.prisma.mvpCanvas.create({
      data: {
        targetAudience: dto.targetAudience,
        valueProposal: dto.valueProposal,
        features: dto.features,
        resources: dto.resources,
        challengeId: dto.challengeId,
        kpis: {
          create: dto.kpis,
        },
      },
      include: {
        kpis: true,
      },
    });
  }

  async findAll() {
    return this.prisma.mvpCanvas.findMany({
      include: {
        kpis: true,
      },
    });
  }

  async findOne(id: string) {
    const canvas = await this.prisma.mvpCanvas.findUnique({
      where: { id },
      include: { kpis: true },
    });

    if (!canvas) {
      throw new NotFoundException('MVP Canvas não encontrado');
    }

    return canvas;
  }

  async update(id: string, dto: UpdateMvpCanvaDto) {
    await this.findOne(id);

    return this.prisma.mvpCanvas.update({
      where: { id },
      data: {
        ...dto,
        kpis: dto.kpis
          ? {
            deleteMany: {},
            create: dto.kpis,
          }
          : undefined,
      },
      include: { kpis: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.mvpCanvas.delete({
      where: { id },
    });
  }
}
