import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ChallengeModule } from './challenge/challenge.module';

@Module({
  imports: [AuthModule, ChallengeModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
