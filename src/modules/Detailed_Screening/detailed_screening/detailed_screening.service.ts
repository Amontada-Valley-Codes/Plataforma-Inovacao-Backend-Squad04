import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { typeUser } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class DetailedScreeningService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria id inicial para triagem detalhada
    async create(challengeId: string,enterpriseId:string) {
        const verify = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!verify) throw new NotFoundException("Desafio não encontrado.")

        const existingScreening = await this.prisma.detailedScreening.findFirst({ where: { challengeId } })
        if (existingScreening) throw new ConflictException("Já existe uma triagem detalhada para este desafio.");

        return this.prisma.detailedScreening.create({ data: { challengeId,enterpriseId }, select: { id: true } })
    }

    //* retorna todos os dados da triagem detalhada por id
    async return(id: string, enterpriseId: string | null, TypeUser: typeUser) {
        const verify = await this.prisma.detailedScreening.findUnique({ where: { id } })
        if (!verify) throw new NotFoundException("Desafio não encontrado.")

        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado')

        return await this.prisma.detailedScreening.findUnique({
            where: { id },
            include: {
                immersionDocument: {
                    include: {
                        mapEmpathies: true,
                        problemTree: true,
                    },
                },
                conceptionDocument: {
                    select: {
                        FinancialCapacity: true,
                        InitialRisks: true,
                        ProductOverview: true,
                        MakeorBuy: true,
                        SolutionAlternatives: true,
                        TechnicalCapability: true,
                    },
                },
            }
        })

    }
    async findAll(enterpriseId: string | null, TypeUser: typeUser) {
        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado');

        return this.prisma.detailedScreening.findMany({
            where: {
                ...(enterpriseId && { enterpriseId }),
            },
            include: {
                immersionDocument: {
                    include: {
                        mapEmpathies: true,
                        problemTree: true,
                    },
                },
                conceptionDocument: {
                    select: {
                        FinancialCapacity: true,
                        InitialRisks: true,
                        ProductOverview: true,
                        MakeorBuy: true,
                        SolutionAlternatives: true,
                        TechnicalCapability: true,
                    },
                },
            }
        })
    }

    //*apaga todos os dados da triagem detalhada 
    async deleteScreening(id: string) {
        const verify = await this.prisma.detailedScreening.findUnique({ where: { id } })
        if (!verify) throw new NotFoundException("triagem não encontrada")

        return this.prisma.detailedScreening.delete({ where: { id } })
    }
}



