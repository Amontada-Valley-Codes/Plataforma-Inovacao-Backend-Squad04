import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeStatus } from '@prisma/client';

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
        return await this.prisma.ideia.create({
            data: {
                ideia: comments,
                userId: idUser,
                challengeId: challengeIds,
            },
            include: {
                users: { select: { name: true } }
            }
        })
    }

    //retornar os desafio e os comentarios/votes
    // async returnChallengeAndUser(challengeId: string) {
    //     return await this.prisma.challenge.findUnique({
    //         where: { id: challengeId }, //retorna todas as informações daquele desafio
    //         include: {
    //             Ideia: {
    //                 include: {
    //                     users: { select: { name: true } },
    //                     IdeaLike:{select: li} // pega o nome do usuário que comentou
    //                 },
    //             },
    //         },
    //     });
    // }


    async returnChallengeWithIdeasAndSortedLikes(challengeId: string) {
        // Busca o desafio com as ideias e o contador de likes de cada ideia
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
            include: {
                Ideia: {
                    include: {
                        users: { select: { name: true } }, // usuário que criou a ideia
                        _count: { select: { IdeaLike: true } }, // conta quantos likes cada ideia tem
                    },
                },
            },
        });

        if (!challenge) throw new NotFoundException('Desafio não encontrado');

        // mapeia para um formato mais enxuto e ordena pelo número de likes
        const ideasSorted = challenge.Ideia
            .map((i) => ({
                id: i.id,
                ideia: i.ideia,
                userName: i.users.name,
                likesCount: i._count.IdeaLike,
            }))
            .sort((a, b) => b.likesCount - a.likesCount); // do maior para o menor

        return {
            id: challenge.id,
            name: challenge.name,
            startDate: challenge.startDate,
            endDate: challenge.endDate,
            area: challenge.area,
            description: challenge.description,
            visibility: challenge.visibility,
            status: challenge.status,
            ideas: ideasSorted,
        };
    }


    async findChallenge(id: string) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (exist === null) throw new NotFoundException('detalhes de desafio não foram encontrados!')
        return exist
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

    async toggleLike(userId: string, ideiaId: string) {
        const existing = await this.prisma.ideaLike.findUnique({
            where: { usersId_ideaId: { usersId: userId, ideaId: ideiaId } },
        });

        if (existing) {
            await this.prisma.ideaLike.delete({
                where: { usersId_ideaId: { usersId: userId, ideaId: ideiaId } },
            });
            return { curtida: false, message: 'curtida removida' };
        }

        await this.prisma.ideaLike.create({
            data: { usersId: userId, ideaId: ideiaId },
        });

        return { curtida: true, message: 'curtida adicionada' };
    }


}
