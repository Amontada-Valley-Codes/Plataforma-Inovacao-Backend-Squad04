import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ExperimentationService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria nova experimentation
    async create(challengeId: string) {
        const existingExperimentation = await this.prisma.experimentation.findUnique({ where: { challengeId } })
        if (existingExperimentation) throw new ConflictException(`já existe uma experimentação para este desafio`)

        const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!challenge) throw new NotFoundException("Desafio com esse id não encontrado!")

        return this.prisma.experimentation.create({
            data: {
                challengeId
            }
        })
    }

    //*retorna experimentation
    async findByChallenge(challengeId: string) {
        const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!challenge) throw new NotFoundException("Desafio com esse id não encontrado!")

        return this.prisma.experimentation.findUnique({
            where: { challengeId },
            include: {
                poc: {
                    include: { pocHypotheses: true, poCIndicators: true, pocResultReports: true }
                }
            }
        });
    }

}
