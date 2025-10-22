import { Module } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { EnterpriseController } from './enterprise.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailerService } from 'src/mail/MailerService.service';
import { InviteService } from 'src/invite/invite.service';
import { AuthModule } from 'src/auth/auth.module';
import { CloudinaryService } from 'src/user/types/cloudinary.service';

@Module({
  imports: [AuthModule],
  providers: [EnterpriseService, PrismaService, InviteService, MailerService,CloudinaryService,],
  controllers: [EnterpriseController]
})
export class EnterpriseModule { }
