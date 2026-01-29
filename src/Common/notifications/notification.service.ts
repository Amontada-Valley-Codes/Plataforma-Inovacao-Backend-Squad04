import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  async notifyIdeaDecision(params: {
    ideiaId: string;
    decision: 'REJECTED' | 'ADJUSTMENT_REQUESTED';
    justification?: string;
  }) {
    // Exemplo 1️⃣ — salvar no banco
    await this.prisma.notification.create({
      data: {
        ideiaId: params.ideiaId,
        type: 'IDEA_DECISION',
        message:
          params.decision === 'REJECTED'
            ? 'Sua ideia foi rejeitada'
            : 'Sua ideia precisa de ajustes',
        justification: params.justification,
      },
    });

    // Exemplo 2️⃣ — log (placeholder)
    console.log(
      `📩 Notificação criada para ideia ${params.ideiaId} (${params.decision})`,
    );

    // Exemplo 3️⃣ — futuramente
    // emailService.send(...)
    // pushService.send(...)
  }
}
