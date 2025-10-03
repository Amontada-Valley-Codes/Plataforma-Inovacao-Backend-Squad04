import { ConflictException, ForbiddenException, Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { MailerService } from 'src/mail/MailerService.service';
import { typeUser } from '@prisma/client';
@Injectable()
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService) { }

    //*validando usuario
    async validateUser(email: string, password: string) {

        const user = await this.prisma.users.findUnique({ where: { email } });
        if (!user) throw new UnauthorizedException('Credenciais inválidas');

        if (!user.password) throw new UnauthorizedException('Usuario não possui senha definida (Logar com o google)')

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new UnauthorizedException('Credenciais inválidas');

        return user;
    }

    //*logar usuario
    async login(credentials: LoginDto) {

        const user = await this.validateUser(credentials.email, credentials.password);

        const payload = { // define o que vai ser retornado no token 
            sub: user.id,
            type_user: user.type_user,
            email: user.email,
            enterpriseId: user.enterpriseId
        };

        return {
            access_token: this.jwt.sign(payload)
        };
    }


    //*registrar novo usuario
    async register(dto: RegisterUserDto) {
        let payload;
        try {
            payload = this.jwt.verify(dto.token, { secret: process.env.JWT_SECRET }) as any;
        } catch {
            throw new UnauthorizedException('Token inválido ou expirado');
        }

        // Checar email
        if (dto.email !== payload.email) {
            throw new UnauthorizedException('Email não confere com o convite');
        }

        const userExists = await this.prisma.users.findUnique({ where: { email: dto.email } });
        if (userExists) throw new ConflictException('Email já cadastrado');

        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const user = await this.prisma.users.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
                password: hashedPassword,
                type_user: payload.type_user,
                enterpriseId: payload.enterpriseId,
            },
            select: {
                id: true,
                name: true,
                email: true,
                type_user: true,
                enterpriseId: true,
            },
        });

        await this.prisma.convite.delete({
            where: { email: dto.email },
        });

        return user;
    }

}

