import { Module } from '@nestjs/common';
import { EnterpriseModule } from './enterprise/enterprise.module';
import { AuthModule } from './auth/auth.module';
import { ChallengeModule } from './challenge/challenge.module';
import { startupModule } from './startup/staturp.module';
import { IdeiaModule } from './ideia/ideia.module';

@Module({
  controllers: [],
  providers: [],
  imports: [AuthModule, ChallengeModule,EnterpriseModule,startupModule, IdeiaModule],
})
export class AppModule {}
