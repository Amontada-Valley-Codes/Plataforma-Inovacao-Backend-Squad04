import { NotificationService } from "../notification.service";
import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class IdeaDecisionListener {
  constructor(
    private readonly notificationService: NotificationService,
  ) {}

  @OnEvent('idea.decision.created')
  async handle(payload: {
    ideiaId: string;
    decision: 'REJECTED' | 'ADJUSTMENT_REQUESTED';
  }) {
    await this.notificationService.notifyIdeaDecision({
      ideiaId: payload.ideiaId,
      decision: payload.decision,
    });
  }
}
