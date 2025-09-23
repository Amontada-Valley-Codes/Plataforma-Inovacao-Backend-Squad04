import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register-user.dto';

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

  
      async registerADMIN(dto: RegisterUserDto) {
        const userExists = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (userExists) throw new ConflictException('Credenciais inválidas');

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        if(!hashedPassword) throw new UnauthorizedException('Credenciais inválidas')

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
                password: hashedPassword,
                typeUser: 'ADMINISTRATOR',
            },
            select: {
                id: true,
                name: true,
                email: true,
                typeUser:true,
            },
        });
        return user;
    }

      async registerAVALI(dto: RegisterUserDto) {
        const userExists = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (userExists) throw new ConflictException('Credenciais inválidas');

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        if(!hashedPassword) throw new UnauthorizedException('Credenciais inválidas')

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
                password: hashedPassword,
                typeUser: 'EVALUATOR',
            },
            select: {
                id: true,
                name: true,
                email: true,
                typeUser:true,
            },
        });
        return user;
    }

      async registerGEST(dto: RegisterUserDto) {
        const userExists = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (userExists) throw new ConflictException('Credenciais inválidas');

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        if(!hashedPassword) throw new UnauthorizedException('Credenciais inválidas')

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
                password: hashedPassword,
                typeUser: 'MANAGER',
            },
            select: {
                id: true,
                name: true,
                email: true,
                typeUser:true,
            },
        });
        return user;
    }

      async registerCOMUM(dto: RegisterUserDto) {
        const userExists = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (userExists) throw new ConflictException('Credenciais inválidas');

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        if(!hashedPassword) throw new UnauthorizedException('Credenciais inválidas')

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
                password: hashedPassword,
                typeUser: 'COMMON',
            },
            select: {
                id: true,
                name: true,
                email: true,
                typeUser:true,
            },
        });
        return user;
    }
}

