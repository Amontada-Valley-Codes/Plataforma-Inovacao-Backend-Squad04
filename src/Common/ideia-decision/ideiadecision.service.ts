import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { DecideIdeaDto } from './dto/decideIdeia.dto';
import { typeUser } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

type IdeiaDecisionType =
  | 'APPROVED'
  | 'REJECTED'
  | 'ADJUSTMENT_REQUESTED';

type IdeiaDecisionNegative =
  | 'REJECTED'
  | 'ADJUSTMENT_REQUESTED';

@Injectable()
export class IdeaDecisionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async decideIdea(
    ideiaId: string,
    userId: string,
    userType: typeUser,
    dto: DecideIdeaDto,
  ) {
    // 🔒 Somente ET pode decidir
    if (userType !== typeUser.INNOVATION_OFFICE) {
      throw new ForbiddenException(
        'Apenas o Escritório de Transformação pode validar ideias',
      );
    }

    const ideia = await this.prisma.ideia.findUnique({
      where: { id: ideiaId },
    });

    if (!ideia) {
      throw new NotFoundException('Ideia não encontrada');
    }

    // 📌 Justificativa obrigatória para rejeição ou ajuste
    if (
      (dto.decision === 'REJECTED' ||
        dto.decision === 'ADJUSTMENT_REQUESTED') &&
      !dto.justification
    ) {
      throw new BadRequestException(
        'Justificativa é obrigatória para rejeição ou solicitação de ajustes',
      );
    }

    // 🔄 Transação
    const [decision] = await this.prisma.$transaction([
      this.prisma.ideiaDecision.create({
        data: {
          ideiaId,
          decidedById: userId,
          decision: dto.decision,
          justification: dto.justification,
        },
      }),
      this.prisma.ideia.update({
        where: { id: ideiaId },
        data: {
          status: dto.decision,
        },
      }),
    ]);

    // 🔔 Notificação
    if (dto.decision !== 'APPROVED') {
      this.eventEmitter.emit('idea.decision.created', {
        ideiaId,
        decision: dto.decision as IdeiaDecisionNegative,
      });
    }

    return decision;
  }
}
