import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { UpdateIdeiaDto } from './dto/update_ideia.dto';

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
                    users: { select: { name: true, image: true } }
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
                        users: { select: { name: true, image: true } }, // usuário que criou a ideia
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
                status: i.status,
                ideia: i.ideia,
                userName: i.users.name,
                likesCount: i._count.IdeaLike,
            }))
            .sort((a, b) => b.likesCount - a.likesCount); // do maior para o menor

        return {
            id: challenge.id,
            name: challenge.name,
            // startDate: challenge.startDate,
            // endDate: challenge.endDate,
            area: challenge.involvedAreas,
            description: challenge.problemDescription,
            visibility: challenge.visibility,
            status: challenge.status,
            ideas: ideasSorted,
        };
    }

    //*atualizar ideia
    async update(id: string, userId: string, newIdeia: UpdateIdeiaDto) {
        // Verificar se o comentario existe
        const ideia = await this.prisma.ideia.findUnique({ where: { id } });
        if (!ideia) throw new NotFoundException(`Não existe deia com este ID ${id}`);

        const exist = await this.prisma.ideia.findFirst({ where: { id, userId } })
        if (!exist) throw new ConflictException('você não tem permissão para atualizar esta ideia')

        const commentUpdate = await this.prisma.ideia.update({
            where: { id },
            data: { ideia: newIdeia.ideia }
        })

        return commentUpdate

    }

    //*deleta uma ideia
    async delete(
        ideiaId: string,
        user: { userId: string; type_user: string; enterpriseId?: string },
    ) {
        // 1️Busca a ideia e suas relações
        const ideia = await this.prisma.ideia.findUnique({
            where: { id: ideiaId },
            include: {
                challenge: {
                    select: { enterpriseId: true },
                },
                users: true, // autor do comentário
            },
        });

        if (!ideia) throw new NotFoundException('ideia não encontrada.');

        // Verifica se é o autor do comentário
        const isAuthor = ideia.userId === user.userId;

        // Verifica se é gestor da mesma empresa
        const isGestorDaEmpresa =
            user.type_user === 'MANAGER' &&
            ideia.challenge.enterpriseId === user.enterpriseId;

        // Bloqueia se não for autor nem gestor da empresa
        if (!isAuthor && !isGestorDaEmpresa) {
            throw new ForbiddenException('Você não tem permissão para apagar esta ideia.');
        }

        //Deleta a ideia
        await this.prisma.ideia.delete({
            where: { id: ideiaId },
        });

        return { message: 'ideia removida com sucesso.' };
    }

    // Paginação de ideias com número de votos e comentários
    async findPaginatedIdeias(page: number, limit: number, challengeId: string) {
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId }
        })
        // Garante que o challengeId veio corretamente
        if (!challenge) {
            throw new NotFoundException('challengeId inválido ou não informado');
        }

        // Garante valores padrão seguros
        page = Number(page) || 1;
        limit = Number(limit) || 10;
        const skip = (page - 1) * limit;

        const [ideias, total] = await this.prisma.$transaction([
            this.prisma.ideia.findMany({
                where: {
                    challengeId: challengeId.trim(), // 🔹 remove espaços e garante string limpa
                },
                skip,
                take: limit,
                orderBy: {
                    IdeaLike: { _count: 'desc' },
                },
                select: {
                    id: true,
                    ideia: true,
                    createdAt: true,
                    status: true,
                    users: {
                        select: {
                            name: true,
                            email: true,
                            image: true,
                            Comment_ideia: {
                                select: {
                                    id: true,
                                    comment: true
                                },
                            },
                        },
                    },
                    _count: {
                        select: {
                            Comment_ideia: true,
                            IdeaLike: true,

                        },
                    },
                },
            }),

            this.prisma.ideia.count({
                where: { challengeId: challengeId.trim() },
            }),
        ]);

        return {
            data: ideias,
            meta: {
                // total,
                totalIdeias: total, // total de ideias encontradas
                page,
                limit,
            },
        };
    }

    async approved(id: string) {
        const exist = await this.prisma.ideia.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException('ideia não encontrada')
        return this.prisma.ideia.update({ where: { id }, data: { status: 'APPROVED' } })
    }

    async rejected(id: string) {
        const exist = await this.prisma.ideia.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException('ideia não encontrada')
        return this.prisma.ideia.update({ where: { id }, data: { status: 'REJECTED' } })
    }
}
