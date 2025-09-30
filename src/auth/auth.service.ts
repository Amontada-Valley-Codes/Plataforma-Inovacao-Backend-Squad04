import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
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
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService,) { }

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
    // ...
    // AJUSTE NO MÉTODO REGISTER
    // async register(dto: RegisterUserDto) {
    //     // 1. ... (Seu código de verificação de usuário existente)

    //     // 2. ... (Seu código de hash de senha)

    //     // 3. Procura convite e valida o token. O RegisterUserDto precisa ter o campo 'token'.
    //     const convite = await this.prisma.convite.findUnique({
    //         where: {
    //             email: dto.email,
    //             token: dto.token, // Valida apenas se o email E o token corresponderem
    //         },
    //     });

    //     if (!convite) {
    //         throw new NotFoundException("Token de convite inválido ou expirado. Por favor, utilize o link de cadastro fornecido.");
    //     }

    //     // 4. Se o convite for válido, cria o usuário
    //     let user = await this.prisma.users.create({
    //         data: {
    //             // ... (dados do usuário)
    //             enterpriseId: convite.enterpriseId, // Usa o enterpriseId do convite
    //             type_user: convite.type_user,       // Usa o type_user do convite
    //         },
    //         // ... (select)
    //     });

    //     // 5. Deleta o convite
    //     await this.prisma.convite.delete({ where: { id: convite.id } });

    //     return user;
    // }
}
