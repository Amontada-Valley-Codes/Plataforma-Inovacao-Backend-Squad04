import { Module } from '@nestjs/common';
import { EnterpriseModule } from './enterprise/enterprise.module';
import { AuthModule } from './auth/auth.module';
import { ChallengeModule } from './challenge/challenge.module';
import { startupModule } from './startup/staturp.module';
import { IdeiaModule } from './ideia/ideia.module';
import { InviteModule } from './invite/invite.module';
import { CommentIdeiaModule } from './comment-ideia/comment-ideia.module';
import { ChecklistModule } from './checklist/checklist.module';
import { ExperimentationModule } from './experimentation/experimentation.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UserModule } from './user/user.module';
import { CommentsFunnelModule } from './comments_funnel/comments_funnel.module';
import { AdminDashboardModule } from './dashboard-admin/admin-dashboard.module';
import { MatchModule } from './match/match.module';
import { DetailedScreeningModule } from './detailed_screening/detailed_screening.module';
import { TagsModule } from './tags/tags.module';

@Module({
  controllers: [],
  providers: [],
  imports: [AuthModule, UserModule, InviteModule, ChecklistModule, ChallengeModule, IdeiaModule,
    CommentIdeiaModule, ExperimentationModule, EnterpriseModule, startupModule, DashboardModule, AdminDashboardModule,
    CommentsFunnelModule, MatchModule, DetailedScreeningModule, TagsModule]
})
export class AppModule { }
