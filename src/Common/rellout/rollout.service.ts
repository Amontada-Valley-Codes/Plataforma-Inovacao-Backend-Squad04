import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateRolloutEscopoDto } from './dto/create-escopo.dto';
import { CreateRolloutCronogramaDto } from './dto/create-cronograma.dto';
import { CreateRolloutStakeholderDto } from './dto/create-stakeholder.dto';

@Injectable()
export class RolloutService {
  constructor(private prisma: PrismaService) {}

async createEscopo(
  ideiaId: string,
  dto: CreateRolloutEscopoDto,
  userId: string,
) {
  const existing = await this.prisma.rolloutEscopo.findFirst({
    where: { ideiaId },
  });

  if (existing) {
    return this.prisma.rolloutEscopo.update({
      where: { id: existing.id },
      data: { escopo: dto.escopo },
    });
  }

  return this.prisma.rolloutEscopo.create({
    data: {
      ideiaId,
      escopo: dto.escopo,
    },
  });
}

  createCronograma(
    ideiaId: string,
    dto: CreateRolloutCronogramaDto,
    userId: string,
  ) {
    return this.prisma.rolloutCronograma.create({
      data: {
        ideiaId,
        fase: dto.fase,
        dataInicio: new Date(dto.dataInicio),
        dataFim: new Date(dto.dataFim),
        createdBy: userId,
      },
    });
  }

  async createStakeholder(
    ideiaId: string,
    dto: CreateRolloutStakeholderDto,
    userId: string,
  ) {
    const total = await this.prisma.rolloutStakeholder.count({
      where: { ideiaId },
    });

    if (total >= 20) {
      throw new BadRequestException(
        'Limite máximo de 20 stakeholders atingido',
      );
    }

    return this.prisma.rolloutStakeholder.create({
      data: {
        ideiaId,
        nome: dto.nome,
        papel: dto.papel,
        createdBy: userId,
      },
    });
  }
}
