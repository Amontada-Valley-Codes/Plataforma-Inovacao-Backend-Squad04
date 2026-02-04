import { Module } from '@nestjs/common';
import { EnterpriseModule } from './modules/Enterprise/enterprise.module';
import { AuthModule } from './Common/auth/auth.module';
import { ChallengeModule } from './modules/Idea_Submission/challenge/challenge.module';
import { startupModule } from './modules/Startup/staturp.module';
import { IdeiaModule } from './modules/Ideation/ideia/ideia.module';
import { InviteModule } from './Common/invite/invite.module';
import { CommentIdeiaModule } from './modules/Ideation/comment-ideia/comment-ideia.module';
import { ChecklistModule } from './modules/Ideation/checklist/checklist.module';
import { ExperimentationModule } from './modules/Experimentation/experimentation/experimentation.module';
import { DashboardModule } from './Common/dashboard/dashboard.module';
import { UserModule } from './Common/user/user.module';
import { CommentsFunnelModule } from './Common/comments_funnel/comments_funnel.module';
import { AdminDashboardModule } from './Common/dashboard/dashboard-admin/admin-dashboard.module';
import { MatchModule } from './Common/match/match.module';
import { DetailedScreeningModule } from './modules/Detailed_Screening/detailed_screening/detailed_screening.module';
import { TagsModule } from './modules/Ideation/tags/tags.module';
import { StrategicObjectivesModule } from './modules/Pre-Screening/strategic_objectives/strategic_objectives.module';
import { FormModule } from './modules/Idea_Submission/form/form.module';
import { QuestionFormModule } from './modules/Idea_Submission/question_form/question_form.module';
import { FormResponseModule } from './modules/Idea_Submission/form_response/form_response.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationsModule } from './Common/notifications/notifications.module';
import { IdeaDecisionModule } from './Common/ideia-decision/ideiaDecision.module';
import { OnePageModule } from './Common/one-page/one-page.module';
import { MvpCanvasModule } from './Common/mvp-canvas/mpv-canvas.module';
import { FinalScaleReportModule } from './Common/final-scale-report/final-scale-report.module';

@Module({
  controllers: [],
  providers: [],
  imports: [AuthModule, UserModule, InviteModule, ChecklistModule, ChallengeModule, IdeiaModule,
    CommentIdeiaModule, ExperimentationModule, EnterpriseModule, startupModule, DashboardModule, AdminDashboardModule,
    CommentsFunnelModule, MatchModule, DetailedScreeningModule, TagsModule, StrategicObjectivesModule, FormModule,
    QuestionFormModule, FormResponseModule, EventEmitterModule.forRoot(),  IdeaDecisionModule, NotificationsModule, OnePageModule, MvpCanvasModule, FinalScaleReportModule,]
})
export class AppModule { }
