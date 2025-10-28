import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateExperimentationDto } from './dto/create_experimentation.dto';
import { UpdateExperimentationDto } from './dto/update_experimentation.dto';
import { CreateKpisDto } from './dto/create_kpis.dto';
import { UpdateKpisDto } from './dto/update_kpis.dto';

@Injectable()
export class ExperimentationService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria nova experimentation
    async create(challengeId: string, dto: CreateExperimentationDto, usersId: string) {
        await this.relation(challengeId, usersId)
        const existingExperimentation = await this.prisma.experimentation.findUnique({
            where: { challengeId },
        });
        if (existingExperimentation) throw new ConflictException(`já existe uma experimentação para este desafio`)
        return this.prisma.experimentation.create({
            data: {
                usersId,
                ...dto,
                challengeId,
                responsible: dto.responsible ?? [],
            }
        })
    }

    //*retorna experimentation
    async findByChallenge(challengeId: string, usersId: string) {
        await this.relation(challengeId, usersId)
        return this.prisma.experimentation.findUnique({
            where: { challengeId },
            include: {
                Kpis: {
                    select: {
                        id: true,
                        name: true,
                        target: true
                    }
                }
            }
        });
    }

    //*atualiza experimentation
    async update(id: string, dto: UpdateExperimentationDto, usersId: string) {
        const exist = await this.prisma.experimentation.findUnique({ where: { id }, select: { challengeId: true } })
        if (!exist) throw new NotFoundException(`não existe experimentação para este ID ${id}`)

        await this.relation(exist.challengeId, usersId)

        return this.prisma.experimentation.update({ where: { id }, data: { ...dto } })
    }

    //*verifica relaçao de user e challenge com empresa
    async relation(challengeId: string, usersId: string) {

        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
            select: { enterpriseId: true }
        });
        if (!challenge) throw new NotFoundException('Desafio não encontrado');

        const user = await this.prisma.users.findUnique({
            where: { id: usersId },
            select: { enterpriseId: true },
        });

        if (!user) throw new NotFoundException('Usuário não encontrado');
        if (user.enterpriseId !== challenge.enterpriseId) throw new ForbiddenException('Usuário não pertence à empresa responsável por este desafio',);
    }

    //*cria novo KPIs
    async createKpis(id: string, dto: CreateKpisDto, usersId: string) {
        const experimentation = await this.prisma.experimentation.findUnique({ where: { id }, select: { challengeId: true, id: true } })
        if (!experimentation) throw new NotFoundException(`não existe experimentação para este ID ${id}`)

        await this.relation(experimentation.challengeId, usersId)

        return this.prisma.kpis.create({
            data: {
                ...dto,
                experimentationId: experimentation.id,
            },
        });
    }

    //*atualiza um kpis
    async updateKpis(id: string, dto: UpdateKpisDto) {
        const existing = await this.prisma.kpis.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('KPI não encontrado.');
        return this.prisma.kpis.update({
            where: { id },
            data: dto,
        });
    }

    //*Deleta KPI
    async removeKpis(id: string) {
        const existing = await this.prisma.kpis.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException('KPI não encontrado.');

        await this.prisma.kpis.delete({ where: { id } });
        return { message: 'KPI removido com sucesso.' };
    }

    //*Busca um KPI específico
    async findOneKpis(id: string) {
        const kpi = await this.prisma.kpis.findUnique({ where: { id } });
        if (!kpi) throw new NotFoundException('KPI não encontrado.');
        return kpi;
    }
}
