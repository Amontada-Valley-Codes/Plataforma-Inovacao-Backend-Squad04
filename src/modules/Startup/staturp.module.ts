import { Module } from '@nestjs/common';
import { ServiceStartup } from './startup.service';
import { startupController } from './startup.controller';
import { InviteService } from 'src/Common/invite/invite.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthModule } from 'src/Common/auth/auth.module';
import { MailerService } from 'src/Common/mail/MailerService.service';
import { CloudinaryService } from 'src/Common/user/types/cloudinary.service';

@Module({
  imports: [AuthModule],
  providers: [ServiceStartup,InviteService,PrismaService, MailerService,CloudinaryService],
  controllers: [startupController]
})
export class startupModule { }
