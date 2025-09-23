import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { MailerService } from './MailerService';
import { GenerateInviteDto } from './dto/generate-invite.dto';
import { error } from 'console';

@Injectable()
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService, private email: MailerService) { }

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
            typeUser: user.type_user, //tipo de usuario
            email: user.email,
            enterpriseId: user.enterpriseId
        };

        return {
            access_token: this.jwt.sign(payload), //cria e retorna o token
        };
    }

    async invite(dto: GenerateInviteDto) {
        const invite = await this.prisma.convite.create({
            data: {
                email: dto.email,
                enterpriseId: dto.empresaId,
                type_user: dto.type_user,
            },
        });
        const name = await this.prisma.enterprise.findUnique({ where: { id: invite.enterpriseId }, select: { name: true } })
        if (!name) throw new error("empresa não encontrada!")
        // await this.email.sendRegistrationLink(invite.email, name.name);
        return invite
    }

    async register(dto: RegisterUserDto) {
        // 1. verifica se já existe um usuario com aquele email
        const userExists = await this.prisma.users.findUnique({
            where: { email: dto.email },
        });
        if (userExists) {
            throw new ConflictException('Credenciais inválidas: email já cadastrado');
        }

        // 2. gera hash da senha
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        if (!hashedPassword) {
            throw new UnauthorizedException('Erro ao processar senha');
        }

        // 3. procura convite
        const convite = await this.prisma.convite.findUnique({
            where: { email: dto.email },
        });

        let user
        if (convite) {
            // cria usuário com empresa + tipo definidos pelo convite
            user = await this.prisma.users.create({
                data: {
                    name: dto.name,
                    phone: dto.phone,
                    email: dto.email,
                    password: hashedPassword,
                    enterpriseId: convite.enterpriseId,
                    type_user: convite.type_user,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    type_user: true,
                    enterpriseId: true,
                },
            });

            //deleta o convite depois de usar
            await this.prisma.convite.delete({ where: { id: convite.id } });
        } else {
            throw new NotFoundException("email de usuario sem vinculo com empresa, por favor fale com seu gestor.")
        }

        return user;
    }
}
