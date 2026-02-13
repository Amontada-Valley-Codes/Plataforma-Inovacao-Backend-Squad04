import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePreScreeningDecisionDto } from './dto/create-pre_screeningDecision.dto';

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


  async preScreeningDecision(challengeId: string,dto: CreatePreScreeningDecisionDto,userId: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },select: { id: true, status: true }})
    if (!challenge) throw new NotFoundException('Desafio não encontrado')
    

    if (challenge.status !== 'PRE_SCREENING') {
      throw new BadRequestException('Decisão só pode ser registrada na fase de pré-triagem')}

    const decisionStatusMap = {DISAPPROVE: 'DISAPPROVE',CHANGES_REQUESTED: 'GENERATION'} as const
    const nextChallengeStatus = decisionStatusMap[dto.decision]

    return await this.prisma.$transaction([
      // cria decisão
      this.prisma.preScreeningDecision.create({
        data: {
          status: dto.decision,
          justification: dto.justification,

          challenge: {
            connect: { id: challengeId },
          },

          users: {
            connect: { id: userId },
          },
        },
      }),

      // atualiza challenge
      this.prisma.challenge.update({
        where: { id: challengeId },
        data: {
          status: nextChallengeStatus,
        },
      }),
    ])

  }

  async getPreScreeningJustifications(challengeId: string) {
  // 1️⃣ Verifica se o desafio existe
  const challengeExists = await this.prisma.challenge.findUnique({
    where: { id: challengeId },
    select: { id: true },
  })

  if (!challengeExists) {
    throw new NotFoundException('Desafio não encontrado')
  }

  // 2️⃣ Busca decisões da pré-triagem
  const decisions = await this.prisma.preScreeningDecision.findMany({
    where: {
      challengeId,
    },
    select: {
      id: true,
      status: true,
      justification: true,
      createdAt: true,
      users: {
        select: {
          name: true,
          email: true
        }
      }
    }
  })

  return decisions
}

}
