import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMvpCanvasDto } from './dto/create-mvp_canva.dto';
import { UpdateMvpCanvasDto } from './dto/update-mvp_canva.dto';

@Injectable()
export class MvpCanvasService {
  constructor(private prisma: PrismaService) { }


  async create(challengeId: string, dto: CreateMvpCanvasDto) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        DetailedScreening: {
          include: { conceptionDocument: true },
        },
        MvpCanvas: true,
      },
    });

    if (!challenge) {
      throw new NotFoundException('Desafio não encontrado');
    }

    if (challenge.status !== 'MATERIALIZATION') {
      throw new BadRequestException(
        'Desafio não está na etapa de materialização',
      );
    }

    if (challenge.MvpCanvas.length > 0) {
      throw new ConflictException(
        'Já existe um MVP Canvas para este desafio',
      );
    }


    return this.prisma.mvpCanvas.create({
      data: {
        challengeId,
        targetAudience: dto.targetAudience,
        valueProposal: dto.valueProposal,
        features: dto.features,
        resources: dto.resources.map((r) => ({
          type: r.type,
          description: r.description,
        })),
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
        challenge: true,
      },
    });
  }


  async findOne(id: string) {
    const canvas = await this.prisma.mvpCanvas.findUnique({
      where: { id },
      include: {
        kpis: true,
        challenge: true,
      },
    });

    if (!canvas) {
      throw new NotFoundException('MVP Canvas não encontrado');
    }

    return canvas;
  }
  async findChallengeWithScore(id: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
      include: {
        Enterprise: {
          include: { IceConfig: true }
        }
      }
    });

    if (!challenge) throw new NotFoundException('Desafio não encontrado');

    if (challenge.finalIceScore === null) {
      throw new PreconditionFailedException(
        'Este desafio ainda não possui um Score ICE calculado. O comitê deve realizar a avaliação primeiro.'
      );
    }
    // Adicionamos uma flag booleana para facilitar a vida do Front-end
    const isAboveCutoff = challenge.finalIceScore >= (challenge.Enterprise?.IceConfig?.cutoffPoint ?? 0);

    return {
      ...challenge,
      isAboveCutoff
    };
  }

  async update(id: string, dto: UpdateMvpCanvasDto) {
    const canvas = await this.prisma.mvpCanvas.findUnique({
      where: { id },
      include: {
        challenge: true,
      },
    });

    if (!canvas) {
      throw new NotFoundException('MVP Canvas não encontrado');
    }

    if (canvas.challenge.status !== 'MATERIALIZATION') {
      throw new ForbiddenException(
        'MVP Canvas não pode ser editado fora da etapa de materialização',
      );
    }

    const data: any = {};

    if (dto.targetAudience !== undefined) {
      data.targetAudience = dto.targetAudience;
    }

    if (dto.valueProposal !== undefined) {
      data.valueProposal = dto.valueProposal;
    }

    if (dto.features !== undefined) {
      data.features = dto.features;
    }

    if (dto.resources !== undefined) {
      data.resources = dto.resources.map((r) => ({
        type: r.type,
        description: r.description,
      }));
    }

    if (dto.kpis !== undefined) {
      data.kpis = {
        deleteMany: {},
        create: dto.kpis,
      };
    }

    return this.prisma.mvpCanvas.update({
      where: { id },
      data,
      include: {
        kpis: true,
      },
    });
  }



  async remove(id: string) {
    const canvas = await this.prisma.mvpCanvas.findUnique({
      where: { id },
      include: {
        challenge: true,
      },
    });

    if (!canvas) {
      throw new NotFoundException('MVP Canvas não encontrado');
    }

    if (canvas.challenge.status !== 'MATERIALIZATION') {
      throw new ForbiddenException(
        'MVP Canvas não pode ser removido fora da etapa de materialização',
      );
    }

    return this.prisma.mvpCanvas.delete({
      where: { id },
    });
  }
}
