import { Module } from '@nestjs/common';
import { IdeaDecisionListener } from './listeners/ideaDecision.listener';
import { NotificationService } from './notification.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule], // 🔴 ISSO RESOLVE TUDO
  providers: [
    IdeaDecisionListener,
    NotificationService,
  ],
  exports: [NotificationService],
})
export class NotificationsModule {}
