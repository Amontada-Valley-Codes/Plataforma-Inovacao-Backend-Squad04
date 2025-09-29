import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { ChallengeStatus } from '@prisma/client';
import { UpdateStatusDto } from './dto/update_status.dto';

@Injectable()
export class ChallengeService {
    constructor(private readonly prisma: PrismaService) { }

    //cria um novo desafio
    async createChallenge(data: createChallengeDto) {
        return this.prisma.challenge.create({
            data:
                data
        })
    }

    //retorna todos os desafios
    async findAll() {
        return await this.prisma.challenge.findMany({
            select: {
                id: true,
                name: true,
                endDate: true,
                status: true,
            },
        })
    }


    //rota para criar comentario e incluir da tabela user o nome do usuario
    async comments(idUser: string, comments: string, challengeIds: string) {
        return await this.prisma.comment.create({
            data: {
                comment: comments,
                userId: idUser,
                challengeId: challengeIds,
            },
            include: {
                users: { select: { name: true } }
            }
        })
    }

    //retornar os desafio e os comentarios/votes
    async returnChallengeAndUser(challengeId: string) {
        return await this.prisma.challenge.findUnique({
            where: { id: challengeId }, //retorna todas as informações daquele desafio
            include: {
                Comment: {
                    include: {
                        users: { select: { name: true } }, // pega o nome do usuário que comentou
                    },
                },
            },
        });
    }

    async findChallenge(id: string) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('detalhes de desafio não foram encontrados!')
        return exist
    }

    // async deleteChallenge(id: string) {
    //     const exist = await this.prisma.challenge.findUnique({ where: { id } })
    //     if (exist === null) throw new NotFoundException('desafio com esse id nao foi encontrado!')
    //     return await this.prisma.challenge.delete({ where: { id } })
    // }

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

    //retorna por status do kaban/funil
    async returnChallengeStatus(status: ChallengeStatus) {
        return await this.prisma.challenge.findMany({ where: { status } })
    }

    //atualizar o status (quando o user arrastar o card)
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

    // async vote(id: string) {
    //     return this.prisma.challenge.update({
    //         where: { id },
    //         data: { votes: { increment: 1 } },
    //     });
    // }

}
