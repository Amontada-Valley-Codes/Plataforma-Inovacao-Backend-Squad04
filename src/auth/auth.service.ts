import { ConflictException, ForbiddenException, Injectable, Logger, NotFoundException, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';
// import { MailerService } from '../mail/MailerService';
import { GenerateInviteDto } from './dto/generate-invite.dto';
import { error } from 'console';
import { typeUser } from '@prisma/client';
import * as crypto from 'crypto';
@Injectable()
export class AuthService implements OnModuleInit {
    private readonly logger = new Logger(AuthService.name)
    constructor(private jwt: JwtService, private prisma: PrismaService) { }

    //* Seed de admin
    async onModuleInit() {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        const admiName = process.env.ADMIN_NAME;

        const existingUser = await this.prisma.users.findUnique({
            where: { email: adminEmail },
        });


        if (existingUser) {
            this.logger.log('[seedAdmin] Já existe. Nenhum novo usuário foi criado.');
            return;
        }

        if (!adminEmail || !adminPassword || !admiName) {
            this.logger.error('[seedAdmin] Variável de ambiente indefinida. Abortando seed.');
            return;
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        await this.prisma.users.create({
            data: {
                name: admiName,
                email: adminEmail,
                password: hashedPassword,
                type_user: 'ADMINISTRATOR',
            },
        });

        this.logger.log('[SeedAdmin] Admin criado com sucesso!');
    }

    async validateUser(email: string, password: string) {
        const user = await this.prisma.users.findUnique({ where: { email } });
        if (!user) throw new UnauthorizedException('Credenciais inválidas');
        if (!user.password) throw new UnauthorizedException('Usuario não possui senha definida (Logar com o google)')
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new UnauthorizedException('Credenciais inválidas');

        return user;
    }

    async login(credentials: LoginDto) { //função para logar usuario

        //recebe o usuario que esta sendo logado que vem do metodo validateUser() que verifica se email e senha esta certo
        const user = await this.validateUser(credentials.email, credentials.password);

        const payload = { // define o que vai ser retornado no token 
            sub: user.id, //id dele
            type_user: user.type_user, //tipo de usuario
            email: user.email,
            enterpriseId: user.enterpriseId
        };

        return {
            access_token: this.jwt.sign(payload), //cria e retorna o token
        };
    }

      generateInviteToken(payload: { email: string; type_user: string; enterpriseId: string }) : string{
      
        return this.jwt.sign(payload); // usa config do módulo
    }

    // AJUSTE NO MÉTODO REGISTER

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

