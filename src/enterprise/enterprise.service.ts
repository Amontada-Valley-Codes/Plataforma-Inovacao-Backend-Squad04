import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { Enterprise } from '@prisma/client';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';
import { AuthService } from 'src/auth/auth.service';
import { MailerService } from 'src/mail/MailerService.service';

@Injectable()
export class EnterpriseService {
    constructor(private readonly prisma: PrismaService, private authService: AuthService, private email: MailerService) { }

    async createEnterprise(data: CreateEnterpriseDto) {
        // Verifica se já existe empresa com o mesmo CNPJ
        const existing = await this.prisma.enterprise.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (existing) throw new ConflictException('Empresa já cadastrada!');

        // Cria a empresa
        const enterprise = await this.prisma.enterprise.create({
            data: {
                name: data.name,
                cnpj: data.cnpj,
                sector: data.sector,
                description: data.description,
                address: data.address,
                email: data.email,
            },
        });

        //Gera convite para o gestor
        const token = this.authService.generateInviteToken({
            email: data.gestorEmail,
            enterpriseId: enterprise.id,
            type_user: 'MANAGER', // sempre manager para o gestor
        });

        //Salva convite no banco
        await this.prisma.convite.create({
            data: {
                email: data.gestorEmail,
                enterpriseId: enterprise.id,
                type_user: 'MANAGER',
                token,
            },
        });

        //  Envia e-mail com link de cadastro
        await this.email.sendRegistrationLink(
            data.gestorEmail,
            enterprise.name,
            token
        );

        return enterprise;
        // return enterprise
    }

    async findMany() { return await this.prisma.enterprise.findMany() }

    async findOne(id: string): Promise<Enterprise | null> {
        const foundUser = await this.prisma.enterprise.findUnique(
            { where: { id } }
        )
        if (!foundUser) {
            throw new NotFoundException(
                `empresa com o ID ${id} não encontrado!`)
        }
        return foundUser
    }

    async update(id: string, data: UpdateEnterpriseDto): Promise<Enterprise | null> {
        const foundId = await this.prisma.enterprise.findUnique({ where: { id } })

        if (!foundId) {
            throw new NotFoundException(`empresa com o ID ${id} não encontrado!`)
        }
        return await this.prisma.enterprise.update({ where: { id }, data })

    }

    async remove(id: string): Promise<Enterprise | null> {

        try {
            return await this.prisma.enterprise.delete({ where: { id } })
        } catch {
            throw new NotFoundException(
                `empresa com o ID ${id} não encontrado!`)
        }

    }


}


