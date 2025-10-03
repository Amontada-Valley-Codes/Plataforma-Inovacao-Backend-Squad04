import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeStatus } from '@prisma/client';

@Injectable()
export class ChallengeService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria um novo desafio
    async createChallenge(data: createChallengeDto) {
        return this.prisma.challenge.create({
            data:
                data
        })
    }

    //*retorna só os desafios com visibilidade PUBLIC
    async chellengePublic() {
        return await this.prisma.challenge.findMany({
            where: { visibility: 'PUBLIC' },
            select: {
                id: true,
                name: true,
                endDate: true,
                status: true,
                visibility:true
            }
        })
    }

    //*retorna todos os desafios
    async findAll() {
        return await this.prisma.challenge.findMany({
            select: {
                id: true,
                name: true,
                endDate: true,
                status: true,
                visibility:true
            },
        })
    }


    //*Retorna um desafio pelo ID
    async findChallenge(id: string) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('detalhes de desafio não foram encontrados!')
        return exist
    }

    //*atualiza um desafio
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

    //*retorna por status do kaban/funil
    async returnChallengeStatus(status: ChallengeStatus) {
        return await this.prisma.challenge.findMany({ where: { status } })
    }

    //*atualizar o status (quando o user arrastar o card)
    async putStatus(id: string, updateStatusDto: UpdateStatusDto) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('desafio com esse id nao foi encontrado!')
        return await this.prisma.challenge.update({
            where: { id },
            data: {
                status: updateStatusDto.status
            }
        })
    }

}
