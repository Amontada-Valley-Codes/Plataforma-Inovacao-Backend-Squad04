import { Module } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { MailerService } from "src/mail/MailerService.service";
import { InviteService } from "../invite/invite.service";
import { InviteController } from "./invite.controller";
import { AuthModule } from "src/auth/auth.module";

@Module({
    imports: [AuthModule],
    controllers: [InviteController],
    providers: [InviteService, PrismaService, MailerService],
    exports: []
})

export class InviteModule { }