import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { CreateConviteDto } from './dto/Create-Convite.Dto';

@Injectable()
export class AuthService {
    constructor(private jwt: JwtService, private prisma: PrismaService) { }

    async validateUser(email: string, password: string) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user) throw new UnauthorizedException('Credenciais inválidas');

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new UnauthorizedException('Credenciais inválidas');

        return user;
    }

    async login(dto: LoginDto) {
        const user = await this.validateUser(dto.email, dto.password);

        const payload = {
            sub: user.id,
            typeUser: user.typeUser,
            email: user.email,
        };

        return {
            access_token: this.jwt.sign(payload),
        };
    }
async invite(dto:CreateConviteDto) {
    const invite = await this.prisma.Convite.create({
        data: {
            email: dto.email,
            empresaId: dto.empresaId,
            typeUser: dto.typeUser,
        },
    });

    await this.email.sendInviteEmail(invite.email);
    return invite;
}
  
async register(dto: RegisterUserDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email }
    
    });

    if (existingUser) throw new ConflictException('Email já está em uso');

const hashedPassword = await bcrypt.hash(dto.password, 10);
if (!hashedPassword) throw new UnauthorizedException('Erro ao cadastrar usuário');

const convite = await this.prisma.convite.findUnique({
    where: { email: dto.email },
});
let user 
if (convite) {

    user = await this.prisma.user.create({
        data: {
            name: dto.name,
            phone: dto.phone,
            email: dto.email,
            password: hashedPassword,
            typeUser: convite.typeUser,
            empresaId: convite.empresaId,
        },

    select: {id:true,

        name:true, 
        email:true, 
        typeUser:true,
        empresaId:true,
        phone:true}


    });
    await this.prisma.convite.delete({ where: { id: convite.id } });
} else {
    throw new UnauthorizedException('Convite não encontrado para este email');  
}
    return user;    
}}
