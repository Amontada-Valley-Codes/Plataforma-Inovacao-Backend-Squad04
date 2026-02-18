import { ConflictException, ForbiddenException, Injectable, NotFoundException, PreconditionFailedException } from '@nestjs/common';
import { typeUser } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateIceScoreDto } from './dto/update-score-ice.dto';

@Injectable()
export class DetailedScreeningService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria id inicial para triagem detalhada
    async create(challengeId: string, enterpriseId: string) {
        const verify = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!verify) throw new NotFoundException("Desafio não encontrado.")

        const existingScreening = await this.prisma.detailedScreening.findFirst({ where: { challengeId } })
        if (existingScreening) throw new ConflictException("Já existe uma triagem detalhada para este desafio.");

        return this.prisma.detailedScreening.create({ data: { challengeId, enterpriseId }, select: { id: true } })
    }

    //* retorna todos os dados da triagem detalhada por id
    async return(challengeId: string, enterpriseId: string | null, TypeUser: typeUser) {
        const verify = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!verify) throw new NotFoundException("Desafio não encontrado.")

        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado')

        return await this.prisma.detailedScreening.findFirst({
            where: { challengeId },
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


    async calculateIceScore(challengeId: string, dto: UpdateIceScoreDto) {
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
            include: {
                Enterprise: {
                    include: {
                        IceConfig: true
                    }
                }
            },
        });

        if (!challenge) {
            throw new NotFoundException('Desafio não encontrado.');
        }

        const config = challenge.Enterprise?.IceConfig;

        if (!config) {
            throw new PreconditionFailedException(
                'Configuração ICE não encontrada para esta empresa. O Comitê deve definir os pesos antes de calcular o score.'
            );
        }

        const finalScore =
            (dto.impactScore * config.weightImpact) +
            (dto.confidenceScore * config.weightConfidence) +
            (dto.easeScore * config.weightEase);

        return this.prisma.challenge.update({
            where: { id: challengeId },
            data: {
                ...dto,
                finalIceScore: finalScore,
            },
        });
    }

    //*apaga todos os dados da triagem detalhada 
    async deleteScreening(id: string) {
        const verify = await this.prisma.detailedScreening.findUnique({ where: { id } })
        if (!verify) throw new NotFoundException("triagem não encontrada")

        return this.prisma.detailedScreening.delete({ where: { id } })
    }
}



