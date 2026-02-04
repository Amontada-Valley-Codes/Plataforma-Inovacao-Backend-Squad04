import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBuyMaterializationDto } from './dto/create-buy-materialization.dto';
import { UpdateBuyMaterializationDto } from './dto/update-buy-materialization.dto';
import { Prisma } from '@prisma/client';
import { SelectionCriteriaDto } from './dto/selection-criteria.dto';

@Injectable()
export class BuyMaterializationService {
  constructor(private readonly prisma: PrismaService) { }

  private mapSelectionCriteria(
    criteria: SelectionCriteriaDto[],
  ): Prisma.InputJsonValue {
    return criteria.map(c => ({
      criterio: c.criterio,
      peso: c.peso,
    }));
  }


  async create(id: string, dto: CreateBuyMaterializationDto) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
    });

    if (!challenge) {
      throw new NotFoundException('Desafio não encontrado!');
    }

    return this.prisma.buyMaterialization.create({
      data: {
        challengeId: id,
        selectionCriteria: this.mapSelectionCriteria(dto.selectionCriteria),
        hmwProblem: dto.hmwProblem,
        challengeRules: dto.challengeRules,
        editalFileUrl: dto.editalFileUrl,
        status: dto.status,
      },
    });
  }

  async findAll() {
    return await this.prisma.buyMaterialization.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.buyMaterialization.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException('Materialização Buy não encontrada');
    }

    return item;
  }

  async update(id: string, dto: UpdateBuyMaterializationDto) {
    await this.findOne(id);

    return this.prisma.buyMaterialization.update({
      where: { id },
      data: {
        ...(dto.hmwProblem && { hmwProblem: dto.hmwProblem }),
        ...(dto.challengeRules && { challengeRules: dto.challengeRules }),
        ...(dto.editalFileUrl && { editalFileUrl: dto.editalFileUrl }),
        ...(dto.status && { status: dto.status }),
        ...(dto.selectionCriteria && {
          selectionCriteria: this.mapSelectionCriteria(dto.selectionCriteria),
        }),
      },
    });
  }


  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.buyMaterialization.delete({
      where: { id },
    });
  }
}
