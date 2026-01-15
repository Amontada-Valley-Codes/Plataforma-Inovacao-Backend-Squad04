import { Injectable } from '@nestjs/common';
import { CreateStrategicObjectiveDto } from './dto/create-strategic-objective.dto';
import { UpdateStrategicObjectiveDto } from './dto/update-strategic-objective.dto';

import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StrategicObjectivesService {
  constructor(private readonly prisma: PrismaService) { }

  create(dto: CreateStrategicObjectiveDto) {
    return this.prisma.strategicObjective.create({ data: dto });
  }

  findAll() {
    return this.prisma.strategicObjective.findMany({
      orderBy: { createdAt: 'asc' },
    });
  }

  findOne(id: string) {
    return this.prisma.strategicObjective.findUnique({
      where: { id },
    });
  }

  update(id: string, dto: UpdateStrategicObjectiveDto) {
    return this.prisma.strategicObjective.update({
      where: { id },
      data: dto,
    });
  }

  remove(id: string) {
    return this.prisma.strategicObjective.delete({
      where: { id },
    });
  }
}