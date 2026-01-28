import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { CompanySector } from '@prisma/client';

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
            enterpriseId: user.enterpriseId,
            startupId: user.startupId
        };

        return {
            access_token: this.jwt.sign(payload)
        };
    }

    //*Registrar usuario e com token
    async register(data: { name: string, email: string, phone: string, password: string, token: string, sector: CompanySector,}) {
        const invite = await this.prisma.convite.findUnique({ where: { token: data.token } });

        if (!invite) throw new BadRequestException('Convite inválido');
        if (invite.used) throw new BadRequestException('Convite já usado');
        if (invite.expiresAt < new Date()) throw new BadRequestException('Convite expirado');
        if (invite.email !== data.email) throw new BadRequestException('Email não é o esperado.')

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = await this.prisma.users.create({
            data: {
                name: data.name,
                phone: data.phone,
                email: invite.email,
                sector: data.sector,
                password: hashedPassword,
                type_user: invite.type_user,
                enterpriseId: invite.enterpriseId,
                startupId: invite.startupId
            },
            select: { id: true, name: true, email: true, type_user: true, enterpriseId: true, startupId: true, sector: true, },
        });

        await this.prisma.convite.update({
            where: { id: invite.id },
            data: { used: true },
        });

        return { message: 'Usuário cadastrado com sucesso', userId: user.id };
    }

    async resetPassword(data: ResetPasswordDto) {
        const resetPassword = await this.prisma.passwordReset.findUnique({
            where: { token: data.token }
        })
        if (!resetPassword) throw new BadRequestException('Convite inválido');
        if (resetPassword.used) throw new BadRequestException('Convite ja usado');
        if (resetPassword.expiresAt < new Date()) throw new BadRequestException('Convite expirado');
        if (resetPassword.email !== data.email) throw new BadRequestException('Email invalido');
        if (resetPassword.phone !== data.phone) throw new BadRequestException('Telefone invalido');

        const hashedPassword = await bcrypt.hash(data.newPassword, 10);
        const user = await this.prisma.users.update({
            where: { id: resetPassword.userId },
            data: {
                password: hashedPassword,
            },
        });

        await this.prisma.passwordReset.update({
            where: { id: resetPassword.id },
            data: { used: true },
        });

        return {
            message: 'Senha redefinida com sucesso!'
        };
    }


}