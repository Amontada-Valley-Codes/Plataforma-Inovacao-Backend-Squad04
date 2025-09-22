import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';

@Injectable()
export class ChallengeService {
    constructor(private readonly prisma: PrismaService) { }

    async createChallenge(data: createChallengeDto) {
        return this.prisma.challenge.create({
            data:
                data
        })
    }

    
    async chellengePublic() {
        return await this.prisma.challenge.findMany({ where:{ visibility: 'PUBLIC'},
            select: {
                id:true,
                name: true,
                endDate: true,
                status: true
            }
        })
    }

    async findAll() {
        return await this.prisma.challenge.findMany({
            select: {
                id:true,
                name: true,
                endDate: true,
                status: true
            }
        })
    }


    async findChallenge(id: string) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('detalhes de desafio não foram encontrados!')
        return exist
    }

    async deleteChallenge(id: string) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('desafio com esse id nao foi encontrado!')
        return await this.prisma.challenge.delete({ where: { id } })
    }

    async updateChallege(id: string, data: UpdateChallengeDto) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('desafio com esse id nao foi encontrado!')
        return await this.prisma.challenge.update({
            where: { id },
            data: {
                ...data
            }
        })
    }

}
