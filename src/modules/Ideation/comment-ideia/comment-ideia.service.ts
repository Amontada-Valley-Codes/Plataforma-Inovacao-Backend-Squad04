import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateCommentIdeia } from './dto/update_ideia-comment.dto';

@Injectable()
export class CommentIdeiaService {
    constructor(private readonly prisma: PrismaService) { }

    async create(comment_ideia: string, ideiaId: string, userId: string) {
        // Verificar se a Ideia existe
        const exist = await this.prisma.ideia.findUnique({ where: { id: ideiaId } });
        if (!exist) throw new NotFoundException(`Não existe ideia com este ID ${ideiaId}`);

        // Verifica se o usuário JÁ COMENTOU nesta ideia
        const existingComment = await this.prisma.comment_ideia.findFirst({
            where: {
                ideiaId,
                userId,
            },
        });

        if (existingComment) throw new ConflictException(`cada usuario só pode comentar ideia 1 vez.`);

        // Cria o novo comentário
        const comment = await this.prisma.comment_ideia.create({
            data: {
                comment: comment_ideia,
                ideiaId,
                userId
            }
        });

        return comment;
    }


    async update(id: string, userId: string, newComment: UpdateCommentIdeia) {
        // Verificar se o comentario existe
        const comment = await this.prisma.comment_ideia.findUnique({ where: { id } });
        if (!comment) throw new NotFoundException(`Não existe comentario-ideia com este ID ${id}`);

        const exist = await this.prisma.comment_ideia.findFirst({ where: { id, userId } })
        if (!exist) throw new ConflictException('você não tem permissão para atualizar este comentario')

        const commentUpdate = await this.prisma.comment_ideia.update({
            where: { id },
            data: { comment: newComment.comment }
        })

        return commentUpdate

    }

    async delete(
        commentId: string,
        user: { userId: string; type_user: string; enterpriseId?: string },
    ) {
        // 1️Busca o comentário e suas relações
        const comment = await this.prisma.comment_ideia.findUnique({
            where: { id: commentId },
            include: {
                ideia: {
                    include: {
                        challenge: {
                            select: { enterpriseId: true },
                        },
                    },
                },
                users: true, // autor do comentário
            },
        });

        if (!comment) throw new NotFoundException('Comentário não encontrado.');

        // Verifica se é o autor do comentário
        const isAuthor = comment.userId === user.userId;

        // Verifica se é gestor da mesma empresa
        const isGestorDaEmpresa =
            user.type_user === 'MANAGER' &&
            comment.ideia.challenge.enterpriseId === user.enterpriseId;

        // Bloqueia se não for autor nem gestor da empresa
        if (!isAuthor && !isGestorDaEmpresa) {
            throw new ForbiddenException('Você não tem permissão para apagar este comentário.');
        }

        //Deleta o comentário
        await this.prisma.comment_ideia.delete({
            where: { id: commentId },
        });

        return { message: 'Comentário removido com sucesso.' };
    }


}
