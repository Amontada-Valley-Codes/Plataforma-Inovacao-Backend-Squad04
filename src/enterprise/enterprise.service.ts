import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create_enterprise.dto';
import { Enterprise } from '@prisma/client';
import { UpdateEnterpriseDto } from './dto/update_enterprise.dto';
import { InviteService } from 'src/invite/invite.service';

@Injectable()
export class EnterpriseService {
    constructor(private readonly prisma: PrismaService, private inviteService: InviteService) { }

    async createEnterprise(data: CreateEnterpriseDto) {
        // Verifica se já existe empresa com o mesmo CNPJ
        const existing = await this.prisma.enterprise.findUnique({
            where: { cnpj: data.cnpj },
        });

        if (existing) throw new ConflictException('Empresa já cadastrada!');

        //verifica se já existe usuario com aquele email
        const foundEmail = await this.prisma.convite.findUnique({
            where: { email: data.gestorEmail }
        })

        if (foundEmail) throw new ConflictException('Email ja cadastrado')

        // Cria a empresa
        const enterprises = await this.prisma.enterprise.create({
            data: {
                name: data.name,
                cnpj: data.cnpj,
                sector: data.sector,
                description: data.description,
                address: data.address,
                email: data.email,
                gestorEmail: data.gestorEmail,
                status: 'REVIEW',
            },

        });


        //! envia convite/email para email do gestor
        const token = await this.inviteService.InviteGestor(enterprises.id, data.gestorEmail, enterprises.name)

        return { enterprises, token: token };
    }

    //*retorna todas as empresas
    async findMany() { return await this.prisma.enterprise.findMany({ where: { status: 'REVIEW' } }) }

    //*retorna uma empresa pelo ID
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

    //*atualiza em empresa
    async update(id: string, data: UpdateEnterpriseDto): Promise<Enterprise | null> {
        const foundId = await this.prisma.enterprise.findUnique({ where: { id } })

        if (!foundId) {
            throw new NotFoundException(`empresa com o ID ${id} não encontrado!`)
        }
        return await this.prisma.enterprise.update({ where: { id }, data })

    }

    //*remove uma empresa
    async remove(id: string): Promise<Enterprise | null> {
        try {
            return await this.prisma.enterprise.delete({ where: { id } })
        } catch {
            throw new NotFoundException(
                `empresa com o ID ${id} não encontrado!`)
        }

    }


    //*rota publica para cadastrar nova empresa
    async createEnterprisePublic(data: CreateEnterpriseDto) {
        // Verifica duplicados
        const existing = await this.prisma.enterprise.findUnique({
            where: { cnpj: data.cnpj },
        });
        if (existing) throw new ConflictException('Empresa já cadastrada!');

        // Cria empresa PENDING com gestorEmail
        const enterprise = await this.prisma.enterprise.create({
            data: {
                name: data.name,
                cnpj: data.cnpj,
                sector: data.sector,
                description: data.description,
                address: data.address,
                email: data.email,
                gestorEmail: data.gestorEmail,
                status: 'PENDING',
            },
        });

        return enterprise;
    }


    //* 2️⃣ Lista empresas pendentes (para admin aprovar)
    async getPendingEnterprises() {
        return this.prisma.enterprise.findMany({
            where: { status: 'PENDING' },
            orderBy: { createdAt: 'desc' },
        });
    }

    async approveEnterprise(enterpriseId: string) {
        // Busca a empresa
        const enterprise = await this.prisma.enterprise.findUnique({
            where: { id: enterpriseId },
        });
        if (!enterprise) throw new NotFoundException('Empresa não encontrada.');

        // Atualiza status
        await this.prisma.enterprise.update({
            where: { id: enterpriseId },
            data: { status: 'REVIEW' },
        });

        // Gera convite para gestor automaticamente
        const inviteResult = await this.inviteService.InviteGestor(
            enterprise.id,
            enterprise.gestorEmail,
            enterprise.name
        );

        return inviteResult;
    }


}


