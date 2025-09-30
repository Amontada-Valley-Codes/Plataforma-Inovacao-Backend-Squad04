import { Module } from "@nestjs/common";
import { PrismaModule } from "src/prisma/prisma.module";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { PrismaService } from "src/prisma/prisma.service";
import { JwtStrategy } from "./jwt.strategy";
import { MailerService } from "src/mail/MailerService.service";
// import { MailerService } from "../mail/MailerService";

@Module({
    imports: [JwtModule.register({
        secret: 'meu_segredo',
        signOptions: { expiresIn: '1h' }
    }),],
    controllers: [AuthController],
    providers: [AuthService, PrismaService, JwtStrategy,MailerService],
    exports: []
})

export class AuthModule { }