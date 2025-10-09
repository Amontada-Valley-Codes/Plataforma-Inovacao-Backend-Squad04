import { Module } from '@nestjs/common';
import { EnterpriseModule } from './enterprise/enterprise.module';
import { AuthModule } from './auth/auth.module';
import { ChallengeModule } from './challenge/challenge.module';
import { startupModule } from './startup/staturp.module';
import { IdeiaModule } from './ideia/ideia.module';
import { InviteModule } from './invite/invite.module';
import { CommentIdeiaModule } from './comment-ideia/comment-ideia.module';

@Module({
  controllers: [],
  providers: [],
  imports: [AuthModule,InviteModule, ChallengeModule,IdeiaModule,EnterpriseModule,startupModule, CommentIdeiaModule],
})
export class AppModule {}
