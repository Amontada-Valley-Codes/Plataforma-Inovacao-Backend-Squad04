import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateStrategicObjectiveDto } from './dto/create-strategic-objective.dto';
import { UpdateStrategicObjectiveDto } from './dto/update-strategic-objective.dto';

import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StrategicObjectivesService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateStrategicObjectiveDto) {
    if (!dto) {
      throw new BadRequestException('Dados inválidos para criação do objetivo estratégico.');
    }

    return await this.prisma.strategicObjective.create({
      data: dto,
    });
  }

  async findAll() {
    return await this.prisma.strategicObjective.findMany({
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    if (!id) {
      throw new BadRequestException('ID não informado.');
    }

    const objective = await this.prisma.strategicObjective.findUnique({
      where: { id },
    });

    if (!objective) {
      throw new NotFoundException('Objetivo estratégico não encontrado.');
    }

    return objective;
  }

  async update(id: string, dto: UpdateStrategicObjectiveDto) {
    if (!id) {
      throw new BadRequestException('ID não informado.');
    }

    const exists = await this.prisma.strategicObjective.findUnique({
      where: { id },
    });

    if (!exists) {
      throw new NotFoundException('Objetivo estratégico não encontrado.');
    }

    return await this.prisma.strategicObjective.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    if (!id) {
      throw new BadRequestException('ID não informado.');
    }

    const exists = await this.prisma.strategicObjective.findUnique({
      where: { id },
    });

    if (!exists) {
      throw new NotFoundException('Objetivo estratégico não encontrado.');
    }

    return await this.prisma.strategicObjective.delete({
      where: { id },
    });
  }

  async challegerObjetives(id: string) {
    if (!id) {
      throw new BadRequestException('ID do desafio não informado.');
    }

    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
      select: {
        strategicObjective: {
          select: {
            strategicObjective: {
              select: {
                id: true,
                title: true,
                description: true,
              },
            },
          },
        },
      },
    });


    if (!challenge) {
      throw new NotFoundException('Desafio não encontrado.');
    }

    return challenge;
  }

}