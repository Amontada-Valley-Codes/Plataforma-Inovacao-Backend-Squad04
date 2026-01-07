import { Module } from '@nestjs/common';
import { EnterpriseService } from './enterprise.service';
import { EnterpriseController } from './enterprise.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailerService } from 'src/Common/mail/MailerService.service';
import { InviteService } from 'src/Common/invite/invite.service';
import { AuthModule } from 'src/Common/auth/auth.module';
import { CloudinaryService } from 'src/Common/user/types/cloudinary.service';

@Module({
  imports: [AuthModule],
  providers: [EnterpriseService, PrismaService, InviteService, MailerService,CloudinaryService,],
  controllers: [EnterpriseController]
})
export class EnterpriseModule { }
