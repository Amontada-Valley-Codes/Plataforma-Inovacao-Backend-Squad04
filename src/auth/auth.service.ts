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
    private readonly logger = new Logger(AuthService.name)
    constructor(private jwt: JwtService, private prisma: PrismaService, private email: MailerService) { }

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

    //*cria convite para novo usuario(ROTA DE GESTOR)
    async createInvite(email: string, type_user: typeUser, inviter: any): Promise<string> {
        // Verifica permissões
        if (inviter.type_user === typeUser.MANAGER) {
            if (!inviter.enterpriseId) {
                throw new ForbiddenException('Gestor não vinculado a uma empresa.');
            }
            if (type_user === typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Gestores só podem convidar avaliadores ou usuários comuns.');
            }
        }
        const enterpriseId = inviter.enterpriseId;
        if (!enterpriseId) {
            throw new ForbiddenException('Usuário não tem permissão para gerar convite.');
        }

        // Busca empresa
        const enterprise = await this.prisma.enterprise.findUnique({ where: { id: enterpriseId } });
        if (!enterprise) throw new ForbiddenException('Empresa não encontrada.');

        // Verifica se usuário já existe
        const existingUser = await this.prisma.users.findUnique({ where: { email } });
        if (existingUser) throw new ConflictException('Usuário já cadastrado.');

        // Gera token
        const token = this.generateInviteToken({ email, type_user, enterpriseId });

        if (!type_user) throw new Error('tipo de usuario não foi informado')
        // Cria convite no banco
        await this.prisma.convite.create({
            data: { email, enterpriseId, type_user, token },
        });

        // Envia e-mail
        await this.email.sendRegistrationLink(email, enterprise.name, token);

        // Retorna link
        return `${process.env.APP_URL}/register?token=${token}`;
    }

    //*gera o token para o usuario se cadastrar
    generateInviteToken(payload: { email: string; type_user: string; enterpriseId: string }): string {
        return this.jwt.sign(payload);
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

    //*processo de convite para o usuario gestor inicial de uma empresa
    async InviteGestor(idEmpresa: string, emailgestor: string, nameEmpresa: string) {
        //Gera convite para o gestor
        const token = this.generateInviteToken({
            email: emailgestor,
            enterpriseId: idEmpresa,
            type_user: 'MANAGER'
        });

        //Salva convite no banco
        await this.prisma.convite.create({
            data: {
                email: emailgestor,
                enterpriseId: idEmpresa,
                type_user: 'MANAGER',
                token,
            },
        });

        //  Envia e-mail com link de cadastro
        await this.email.sendRegistrationLink(
            emailgestor,
            nameEmpresa,
            token
        );
    }

    //* Seed de admin
    async seedAdmin() {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        const admiName = process.env.ADMIN_NAME;

        const existingUser = await this.prisma.users.findUnique({
            where: { email: adminEmail },
        });
        if (existingUser) return this.logger.log('[seedAdmin] Já existe. Nenhum novo usuário foi criado.');
        if (!adminEmail || !adminPassword || !admiName) return this.logger.error('[seedAdmin] Variável de ambiente indefinida. Abortando seed.');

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
    async onModuleInit() {
        await this.seedAdmin()
    }
}

