import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateSolutionScaleDto } from './dto/create-solution-scale.dto';
import { UpdateSolutionScaleDto } from './dto/update-solution-scale.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateRolloutDto } from './dto/update-rollout.dto';

@Injectable()
export class SolutionScaleService {
  constructor(private prisma: PrismaService) { }

  async create(challengeId: string, data: CreateSolutionScaleDto) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId }
    })
    if (!challenge) throw new NotFoundException("Desafio não encontrato!")

    const existing = await this.prisma.solutionScale.findUnique({
      where: { challengeId }
    });

    if (existing) {
      throw new ConflictException(
        'Já existe uma escala para este Challenge.'
      );
    }

    return this.prisma.solutionScale.create({
      data: {
        challengeId,
        ...data,
      },
    });
  }

  async updateRolloutPlan(id: string, data: UpdateRolloutDto) {
  const solution = await this.findOne(id);

  return this.prisma.solutionScale.update({
    where: { id },
    data: {
      rolloutScope: data.rolloutScope,
      stakeholders: data.stakeholderIds
        ? {
            set: data.stakeholderIds.map(userId => ({ id: userId })),
          }
        : undefined,
    },
    include: {
      stakeholders: true,
    },
  });
}

  async updateExecutiveSummary(id: string, executiveSummary: string) {
    const solution = await this.prisma.solutionScale.findUnique({
      where: { id }
    })
    if (!solution) throw new NotFoundException(" Escala da Solução não encontrada!")

    return await this.prisma.solutionScale.update({
      where: { id },
      data: { executiveSummary }
    })
  }

  async findAll() {
    return this.prisma.solutionScale.findMany({
      include: { challenge: true },
    });
  }

  async findOne(id: string) {
    const scale = await this.prisma.solutionScale.findUnique({
      where: { id },
      include: { challenge: true },
    });

    if (!scale) {
      throw new NotFoundException('SolutionScale não encontrada');
    }

    return scale;
  }

  async findByChallenge(challengeId: string) {
    const scale = await this.prisma.solutionScale.findUnique({
      where: { challengeId },
    });

    if (!scale) {
      throw new NotFoundException('Escala não encontrada para esse Challenge');
    }

    return scale;
  }

  async update(id: string, data: UpdateSolutionScaleDto) {
    await this.findOne(id);

    return this.prisma.solutionScale.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.solutionScale.delete({
      where: { id },
    });
  }

  async stakeholders(id: string) {
    const users = await this.prisma.challengeHistory.findMany({
      where: {
        challengeId: id
      },
      distinct: ['userId'], // remove duplicados pelo userId
      select: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            type_user: true,
          }
        },
      }
    })

    return users
  }
}
