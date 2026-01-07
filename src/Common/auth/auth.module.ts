import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { PrismaService } from "src/prisma/prisma.service";
import { JwtStrategy } from "./jwt.strategy";
import { MailerService } from "src/Common/mail/MailerService.service";
import { InviteService } from "../invite/invite.service";
import { CloudinaryService } from "../user/types/cloudinary.service";

@Module({
    imports: [JwtModule.register({
        secret: process.env.SECRET_KEY,
        signOptions: { expiresIn: '1d' }
    }),],
    controllers: [AuthController],
    providers: [AuthService, PrismaService, JwtStrategy,MailerService,InviteService,CloudinaryService],
    exports: [JwtModule]
})

export class AuthModule { }