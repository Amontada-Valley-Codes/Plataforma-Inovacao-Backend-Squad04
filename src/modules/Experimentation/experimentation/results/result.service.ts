import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createResultto, UpdateResult } from '../dto/result.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ResultService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria novo relatorio de resultados
    async create(pocId: string, data: createResultto) {
        const verifyPoc = await this.prisma.poc.findUnique({ where: { id: pocId } })
        if (!verifyPoc) throw new NotFoundException("Não existe poc com esse ID!")
        const existingReport = await this.prisma.pocResultReport.findFirst({ where: { pocId }, select: { id: true } })
        if (existingReport) throw new BadRequestException('Já existe um relatório de resultados para esta PoC')

        const kpiIds = [...new Set(data.kpis.map(k => k.kpiId))]

        const existingKpis = await this.prisma.kpis.findMany({ where: { id: { in: kpiIds } }, select: { id: true } })

        if (existingKpis.length !== kpiIds.length) throw new BadRequestException('Um ou mais KPIs informados não existem')

        return this.prisma.pocResultReport.create({ data: { pocId, ...data, kpis: data.kpis as unknown as Prisma.InputJsonValue } })
    }

    //*Busca por PoC
    async findByPoc(pocId: string) {
        const report = await this.prisma.pocResultReport.findFirst({ where: { pocId } });
        if (!report) throw new NotFoundException(`Relatório da PoC ${pocId} não encontrado.`);
        return report;
    }

    //* atualizar relatório de resultado
    async update(id: string, data: UpdateResult) {
        const exist = await this.prisma.pocResultReport.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("PocResult não encontrada!")

        return this.prisma.pocResultReport.update({
            where: { id },
            data: {
                ...data,
                // Fazemos o cast apenas se o campo kpis for enviado no body
                kpis: data.kpis ? (data.kpis as unknown as Prisma.InputJsonValue) : undefined
            }
        });
    }

    //* deletar relatorio de resultado
    async remove(id: string) {
        // Verificamos se existe antes de deletar para retornar erro 404 caso não exista
        const exist = await this.prisma.pocResultReport.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException("PocResult não encontrada!")

        return this.prisma.pocResultReport.delete({
            where: { id }
        });
    }

    //* LIST (lista todos os relatórios do sistema)
    async findAll() {
        return this.prisma.pocResultReport.findMany();
    }
}