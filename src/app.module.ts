import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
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
import { FormResponseModule } from './modules/Idea_Submission/form_response/form_response.module';
import { FormTemplateModule } from './modules/Idea_Submission/form-template/form-template.module';
import { FormTemplateVersionModule } from './modules/Idea_Submission/form-template-version/form-template-version.module';
import { QuestionFormModule } from './modules/Idea_Submission/question_form/question_form.module';
import { SeedModule } from './modules/seed/seed.module';
import { MvpCanvasModule } from './modules/Ideation/mvp_canvas/mvp_canvas.module';
import { BuyMaterializationModule } from './modules/Ideation/buy-materialization/buy-materialization.module';
import { PreScreeningModule } from './modules/Pre-Screening/Screening/pre_screening.module';
import { SponsorModule } from './modules/Ideation/sponsor/sponsor.module';
import { StatusReportModule } from './modules/Experimentation/status-report/status-report.module';
import { UniqueIdentifierModule } from './Common/unique-identifier/unique-identifier.module';
import { UserContextMiddleware } from './Common/middlewares/user-context.middleware';
import { SolutionScaleModule } from './modules/solution-scale/solution-scale.module';
import { ReportModule } from './modules/report/report.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  controllers: [],
  providers: [],
  imports: [AuthModule, UserModule, InviteModule, ChecklistModule, ChallengeModule, IdeiaModule,
    CommentIdeiaModule, ExperimentationModule, EnterpriseModule, startupModule, DashboardModule, AdminDashboardModule,
    CommentsFunnelModule, MatchModule, DetailedScreeningModule, TagsModule, StrategicObjectivesModule, FormResponseModule,
    FormTemplateModule, FormTemplateVersionModule, QuestionFormModule, SeedModule, MvpCanvasModule, BuyMaterializationModule,
    PreScreeningModule, SponsorModule, StatusReportModule, UniqueIdentifierModule,SolutionScaleModule, ReportModule,ScheduleModule.forRoot()]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(UserContextMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
