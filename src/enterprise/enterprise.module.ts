import { Module } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { EnterpriseController } from './enterprise.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthService } from 'src/auth/auth.service';
import { JwtService } from '@nestjs/jwt';
// import { MailerService } from 'src/mail/MailerService';

@Module({
  providers: [EnterpriseService, PrismaService,AuthService,JwtService],
  controllers: [EnterpriseController]
})
export class EnterpriseModule {}
