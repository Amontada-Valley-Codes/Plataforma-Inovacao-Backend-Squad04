import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IceScoreDto } from './dto/ice-score.dto';
import { VisibilityDto } from './dto/visibility.dto';
import { ImpactEvaluationDto } from './dto/impact-evaluation.dto';
import { ValuePropositionDto } from './dto/value-proposition.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class OnePageService {
  constructor(private prisma: PrismaService) {}

  async upsertValueProposition(ideiaId: string, dto: ValuePropositionDto) {
    return this.prisma.onePageSolution.upsert({
      where: { ideiaId },
      update: { valueProposition: dto.valueProposition },
      create: {
        ideiaId,
        valueProposition: dto.valueProposition,
        impactEvaluation: {},
        iceConfiguration: {},
        visibility: 'PRIVATE',
      },
    });
  }

  async updateImpact(ideiaId: string, dto: ImpactEvaluationDto) {
    return this.prisma.onePageSolution.update({
      where: { ideiaId },
      data: { impactEvaluation: dto.impactEvaluation },
    });
  }

async calculateIce(ideiaId: string, dto: IceScoreDto) {
  const calculated =
    dto.ice.impact * dto.weights.impact +
    dto.ice.confidence * dto.weights.confidence +
    dto.ice.ease * dto.weights.ease;

  const finalScore =
    dto.committeeOverride && dto.manualScore
      ? dto.manualScore
      : calculated;

  return this.prisma.onePageSolution.update({
    where: { ideiaId },
    data: {
      iceConfiguration: dto as unknown as Prisma.InputJsonValue,
      finalIceScore: finalScore,
      cutoffApproved: finalScore >= dto.cutoff,
    },
  });
}


  async updateVisibility(ideiaId: string, dto: VisibilityDto) {
    return this.prisma.onePageSolution.update({
      where: { ideiaId },
      data: { visibility: dto.visibility },
    });
  }

  async findOne(ideiaId: string) {
    return this.prisma.onePageSolution.findUnique({
      where: { ideiaId },
      include: { ideia: true },
    });
  }
}
