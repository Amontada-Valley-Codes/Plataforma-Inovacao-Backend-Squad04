import { ConflictException, ForbiddenException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { typeUser } from "@prisma/client";
import { MailerService } from "src/Common/mail/MailerService.service";
import { PrismaService } from "src/prisma/prisma.service";
import * as bcrypt from 'bcrypt';
import { randomUUID } from "crypto";
import { InviteDto } from "./dto/create_invite.dto";
import { RequestPasswordResetDto } from "./dto/request-password-reset.dto";

@Injectable()
export class InviteService {

    private readonly logger = new Logger(InviteService.name)
    constructor(private jwt: JwtService, private prisma: PrismaService, private email: MailerService) { }

    //*cria convite para novo usuario(ROTA DE GESTOR)
    async createInvite(dto: InviteDto, enterpriseId: string) {

        if (!enterpriseId) {
            throw new ForbiddenException('Usuário não está associado a nenhuma empresa(ACESSO NEGADO).');
        }

        // Verifica se a empresa existe
        const enterprise = await this.prisma.enterprise.findUnique({ where: { id: enterpriseId } });
        if (!enterprise) throw new ForbiddenException('Empresa não encontrada.');

        // Verifica se já existe usuário com esse email
        const existingUser = await this.prisma.users.findUnique({ where: { email: dto.email } });
        if (existingUser) throw new ConflictException('Usuário já cadastrado.');
        // Verifica se já existe convite pendente
        const existingInvite = await this.prisma.convite.findFirst({
            where: {
                email: dto.email,
                phone: dto.phone,
                enterpriseId,
                type_user: dto.type_user,
            },
        });
        if (existingInvite) throw new ConflictException('Convite já enviado.');

        // Cria o convite usando a função reutilizável
        //Pega as chaves invite, token e expiresAt do objeto retornado e cria variáveis locais com esses mesmos nomes.
        const { invite, token, expiresAt } = await this.generateInvite(dto.email, enterpriseId, dto.type_user, dto.phone);

        // Gera link e envia email
        const link = `http://localhost:3001/api#/Invite/InviteController_invite?token=${token}`;
        const zap = `https://plataforma-inovacao-squad04-fronten.vercel.app/auth/register?token=${token}`
        //await this.email.sendRegistrationLink(dto.email, enterprise.name, link);

        return {
            message: 'Convite enviado com sucesso',
            inviteId: invite.id,
            token,
            zap,
            expiresAt,
        };
    }


    //*processo de convite para o usuario gestor inicial de uma empresa
    async InviteGestor(enterpriseId: string, emailGestor: string, enterpriseName: string, phone: string) {

        // Verifica se já existe convite pendente para gestor
        const existingInvite = await this.prisma.convite.findFirst({
            where: {
                email: emailGestor,
                enterpriseId,
                type_user: 'MANAGER',
            },
        });
        if (existingInvite) throw new ConflictException('Convite para gestor já enviado.');

        // Cria convite usando função reutilizável
        const { invite, token, expiresAt } = await this.generateInvite(emailGestor, enterpriseId, 'MANAGER', phone);

        // Envia email
        const link = `http://localhost:3001/api?token=${token}`;
        const zap = `https://plataforma-inovacao-squad04-fronten.vercel.app/auth/register?token=${token}`
        //await this.email.sendRegistrationLink(emailGestor, enterpriseName, link);

        return {
            message: 'Convite de gestor enviado com sucesso',
            inviteId: invite.id,
            token,
            zap,
            expiresAt,
        };
    }


    async inviteStartupUser(startupId: string, email: string, phone: string) {
        // Verifica se a startup existe
        const startup = await this.prisma.startup.findUnique({ where: { id: startupId } });
        if (!startup) throw new ForbiddenException('Startup não encontrada.');

        // Verifica se já existe usuário com esse email
        const existingUser = await this.prisma.users.findUnique({ where: { email } });
        if (existingUser) throw new ConflictException('Usuário já cadastrado.');

        // Verifica se já existe convite pendente
        const existingInvite = await this.prisma.convite.findFirst({
            where: {
                email,
                startupId,
                type_user: 'STARTUP',
            },
        });
        if (existingInvite) throw new ConflictException('Convite já enviado para essa startup.');

        // Cria o convite usando a função reutilizável
        const { invite, token, expiresAt } = await this.generateStartupInvite(email, startupId, phone);

        // Atualiza o convite para vincular à startup
        await this.prisma.convite.update({
            where: { id: invite.id },
            data: { startupId },
        });

        // Gera link e envia e-mail (exemplo comentado)
        const link = `http://localhost:3001/api#/Invite/InviteController_invite=${token}`;
        const zap = `https://plataforma-inovacao-squad04-fronten.vercel.app/auth/register?token=${token}`
        //await this.email.sendRegistrationLink(email, startup.name, link);

        return {
            message: 'Convite enviado com sucesso para usuário da startup',
            inviteId: invite.id,
            token,
            expiresAt,
            zap,
        };
    }

    //*Função para gerar o token usado no registro
    async generateInvite(email: string, enterpriseId: string, type_user: typeUser, phone?: string) {
        // 1. Gera token e data de expiração
        const token = randomUUID();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        // 2. Cria o convite no banco
        const invite = await this.prisma.convite.create({
            data: {
                phone,
                email,
                enterpriseId,
                type_user,
                token,
                expiresAt,
            },
        });

        return { invite, token, expiresAt };
    }

    async generateStartupInvite(email: string, startupId: string, phone: string) {
        // 1. Gera token e data de expiração
        const token = randomUUID();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        // 2. Cria o convite no banco
        const invite = await this.prisma.convite.create({
            data: {
                email,
                phone,
                startupId,
                type_user: 'STARTUP',
                token,
                expiresAt,
            },
        });

        return { invite, token, expiresAt };
    }

    //*Solititar recuperação de senha
    async requestPasswordReset(data: RequestPasswordResetDto) {
        // Busca o usuário pelo e-mail
        const userFound = await this.prisma.users.findUnique({
            where: { email: data.email}
        })
        if (!userFound) {
            return { message: 'Email não encontrato' }
        }
        if (userFound.phone !== data.phone) throw new ConflictException('Telefone não compativel com o cadastrado!')

        const token = randomUUID();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

        // Cria ou atualiza o token de reset
        const PasswordReset = await this.prisma.passwordReset.upsert({
            where: { userId: userFound.id },
            update: { token, expiresAt, used: false },
            create: { userId: userFound.id, token, expiresAt, email: userFound.email, phone: userFound.phone },
        });

        const link = `http://localhost:3001/auth/reset=${token}`;
        const zap = `=${token}`; // falta url do front

        return {
            message: 'Você receberá um email para redefinir sua senha.',
            passwordResetId: PasswordReset.id,
            token,
            zap,
            expiresAt,
        };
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
                sector: "ADMINISTRATIVE",
                type_user: 'ADMINISTRATOR',
            },
        });

        this.logger.log('[SeedAdmin] Admin criado com sucesso!');
    }
    async onModuleInit() {
        await this.seedAdmin()
    }
}