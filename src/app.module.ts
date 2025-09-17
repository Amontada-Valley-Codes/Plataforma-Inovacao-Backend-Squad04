import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ChallengeModule } from './challenge/challenge.module';
import { startupModule } from './seeds/staturp.module';

@Module({
  imports: [AuthModule,ChallengeModule,startupModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
