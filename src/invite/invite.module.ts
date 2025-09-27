import { Module } from '@nestjs/common';
import { InviteService } from './invite.service';
import { InviteController } from './invite.controller';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { MailerService } from 'src/auth/MailerService';

@Module({
  imports: [JwtModule.register({
          secret: 'meu_segredo',
          signOptions: { expiresIn: '1h' }
      }),],
      controllers: [InviteController],
      providers: [InviteService, PrismaService, JwtStrategy, MailerService],
      exports: []
})
export class InviteModule {}
