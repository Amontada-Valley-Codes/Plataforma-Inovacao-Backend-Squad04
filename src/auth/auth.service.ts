import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { CloudinaryService } from './types/cloudinary.service';
import { ImageObject } from './types/image-object';
@Injectable()
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService, private readonly cloudinaryService: CloudinaryService) { }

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

    //*Registrar usuario e com token
    async register(data:{name:string, email: string, phone: string, password: string, token: string, images: ImageObject[]}) {
        const invite = await this.prisma.convite.findUnique({ where: { token:data.token } });

        if (!invite) throw new BadRequestException('Convite inválido');
        if (invite.used) throw new BadRequestException('Convite já usado');
        if (invite.expiresAt < new Date()) throw new BadRequestException('Convite expirado');

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = await this.prisma.users.create({
            data: {
                name: data.name,
                phone: data.phone,
                email: invite.email,
                password: hashedPassword,
                type_user: invite.type_user,
                enterpriseId: invite.enterpriseId,
                images:data.images
            },
            select: { id: true, name: true, email: true, type_user: true, enterpriseId: true },
        });

        await this.prisma.convite.update({
            where: { id: invite.id },
            data: { used: true },
        });

        return { message: 'Usuário cadastrado com sucesso', userId: user.id };
    }

}

