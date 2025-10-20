import { Module } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { startupController } from './startup.controller';
import { InviteService } from 'src/invite/invite.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthModule } from 'src/auth/auth.module';
import { MailerService } from 'src/mail/MailerService.service';
import { CloudinaryService } from 'src/user/types/cloudinary.service';

@Module({
  imports: [AuthModule],
  providers: [ServiceStartup,InviteService,PrismaService, MailerService,CloudinaryService],
  controllers: [startupController]
})
export class startupModule { }
