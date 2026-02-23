import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePreScreeningDto } from './dto/create-pre_screening.dto';
import { UpdatePreScreeningDto } from './dto/update-pre_screening.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePreScreeningDecisionDto } from './dto/create-pre_screeningDecision.dto';
import { MailerService } from 'src/Common/mail/MailerService.service';

@Injectable()
export class PreScreeningService {

  constructor(
    private prisma: PrismaService,
    private MailerService: MailerService,
  ) { }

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


  async preScreeningDecision(challengeId: string, dto: CreatePreScreeningDecisionDto, userId: string, enterpriseId: string) {
    // console.log(userId, enterpriseId)
    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId }, select: { id: true, status: true }
    })
    if (!challenge) throw new NotFoundException('Desafio não encontrado')


    if (challenge.status !== 'PRE_SCREENING') {
      throw new BadRequestException('Decisão só pode ser registrada na fase de pré-triagem')
    }

    const decisionStatusMap = { DISAPPROVE: 'DISAPPROVE', CHANGES_REQUESTED: 'GENERATION' } as const
    const nextChallengeStatus = decisionStatusMap[dto.decision]

    //if (dto.decision == 'CHANGES_REQUESTED') {
      //await this.notifyInnovationTeamByEmail(challengeId, userId, enterpriseId, dto.justification)
    //}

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


  private async notifyInnovationTeamByEmail(challengeId: string, userId: string, enterpriseId: string, reason: string,) {
    const usersIT = await this.prisma.users.findMany({
      where: {
        enterpriseId,
        type_user: 'INNOVATION_TEAM'
      },
      select: {
        email: true,
        name: true,
      }

    })

    if (!usersIT.length) return;

    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
      select: { name: true },
    });

    if (!challenge) return;

    const subject = 'Desafio retornado pelo time de transformação';

    const html = this.buildInnovationTeamEmailTemplate(
      challenge.name,
      reason,
    );

    await Promise.all(
      usersIT.map(user =>
        this.MailerService.sendMail({
          to: user.email,
          subject,
          html,
        }),
      ),
    );

    // console.log(usersIT);
  }

  private buildInnovationTeamEmailTemplate(
    challengeTitle: string,
    reason: string,
  ) {
    return `
  <div style="font-family: Arial, Helvetica, sans-serif; background:#f2f4f7; padding:24px">
    <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,0.05)">

      <div style="background:#111827; padding:20px; text-align:center">
        <h1 style="color:#ffffff; margin:0; font-size:22px">
          Notificação de Retorno de Desafio
        </h1>
      </div>

      <div style="padding:24px; color:#374151">
        <p style="font-size:15px; margin:0 0 16px">
          Olá,
        </p>

        <p style="font-size:15px; margin:0 0 16px; line-height:1.6">
          O <strong>time de transformação</strong> retornou o desafio abaixo para análise do 
          <strong>time de inovação</strong>.
        </p>

        <div style="background:#f9fafb; border:1px solid #e5e7eb; padding:14px; border-radius:6px; margin-bottom:16px">
          <strong>Desafio:</strong>
          <div style="margin-top:6px; color:#111827">
            ${challengeTitle}
          </div>
        </div>

        <div style="background:#fff7ed; border:1px solid #fed7aa; padding:14px; border-radius:6px">
          <strong>Motivo do retorno:</strong>
          <div style="margin-top:6px; color:#9a3412">
            ${reason}
          </div>
        </div>

        <p style="font-size:14px; margin-top:20px; color:#4b5563">
          Por favor, realize os ajustes necessários e reenvie o desafio para validação.
        </p>

        <p style="font-size:14px; margin-top:20px">
          Atenciosamente,<br />
          <strong>Plataforma de Inovação</strong>
        </p>
      </div>

      <div style="background:#f9fafb; padding:12px; text-align:center; font-size:12px; color:#9ca3af">
        Este é um e-mail automático. Não responda.
      </div>

    </div>
  </div>
  `;
  }

}
