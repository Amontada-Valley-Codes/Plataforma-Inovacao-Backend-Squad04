import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class IdeiaService {
    constructor(private readonly prisma: PrismaService) { }

    //*rota para criar comentario e incluir da tabela user o nome do usuario
    async comments(idUser: string, ideia: string, challengeIds: string) {

        const existChallenge = await this.prisma.challenge.findUnique({ where: { id: challengeIds } })
        if (!existChallenge) throw new NotFoundException('desafio nao encontrado!')
        try {
            const comment = await this.prisma.ideia.create({
                data: {
                    ideia: ideia,
                    userId: idUser,
                    challengeId: challengeIds,
                },
                include: {
                    users: { select: { name: true } }
                }
            })
            return comment
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                // Retorna um erro 409 amigável
                throw new ConflictException(
                    'Você já enviou uma ideia para esse desafio. Cada usuário só pode enviar uma.'
                );
            }
            throw error;
        }
    }

    //*curtir/discurtir ideia
    async toggleLike(userId: string, ideiaId: string) {

        const foundId = await this.prisma.ideia.findUnique({
            where: { id: ideiaId }
        })
        if (!foundId) throw new NotFoundException('Id não encontrado!')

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

    //*retorna o desafio e suas informações referente a etapa de (ideação)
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

}
