import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PreScreeningService {

  constructor(private prisma: PrismaService) { }

  //*Cria novo dado de pre-triagem
  async createPreScreening(dto: CreatePreScreeningDto, challengeId: string) {
    const exist = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
    if (!exist) throw new NotFoundException("Desafio não encontrado!")

    const alreadyExists = await this.prisma.preScreening.findFirst({
      where: { challengeId },
    });

    if (alreadyExists) {
      throw new BadRequestException(
        'Este desafio já possui uma pré-triagem.',
      );
    }
    return this.prisma.preScreening.create({
      data: {
        ...dto, challengeId
      }
    })

  }

  //*Retorna pre-triagem pelo id do desafio
  async findByChallenge(challengeId: string) {
    const preScreening = await this.prisma.preScreening.findFirst({
      where: { challengeId },
    });

    if (!preScreening) {
      throw new NotFoundException('Pré-triagem não encontrada.');
    }

    return preScreening;
  }

  async findById(id: string) {
    const preScreening = await this.prisma.preScreening.findUnique({
      where: { id },
    });

    if (!preScreening) {
      throw new NotFoundException('Pré-triagem não encontrada.');
    }

    return preScreening;
  }

  //*atualiza pre-triagem
  async updatePreScreening(dto: UpdatePreScreeningDto, id: string) {
    const exist = await this.prisma.preScreening.findUnique({ where: { id } })
    if (!exist) throw new NotFoundException("Pre triagem não encontrada!")
    const updatePreScreening = await this.prisma.preScreening.update({
      where: { id }, data: {
        ...dto
      }
    })
    return updatePreScreening
  }

  //*remove pre-triagem
  async remove(id: string) {
    await this.findById(id);

    return this.prisma.preScreening.delete({
      where: { id },
    });

  }

}
