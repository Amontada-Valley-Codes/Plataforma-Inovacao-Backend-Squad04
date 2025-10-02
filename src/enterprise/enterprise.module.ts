import { Module } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { EnterpriseController } from './enterprise.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthService } from 'src/auth/auth.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { MailerService } from 'src/mail/MailerService.service';

@Module({
  imports: [JwtModule.register({
    secret: 'meu_segredo',
    signOptions: { expiresIn: '1h' }
  }),],
  providers: [EnterpriseService, PrismaService, AuthService,MailerService],
  controllers: [EnterpriseController]
})
export class EnterpriseModule { }
