import { ForbiddenException, Injectable, NotAcceptableException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCommentFunnelDto } from './dto/create_comments_funnel.dto';
import { Context } from '@prisma/client';
import { UpdateCommentFunnel } from './dto/update_comments_funnel.dto';

@Injectable()
export class CommentsFunnelService {
    constructor(private readonly prisma: PrismaService) { }

    async create(challengeId: string, userId: string, enterpriseId: string, comment: CreateCommentFunnelDto) {

        const challenge = await this.prisma.challenge.findFirst({ where: { id: challengeId, enterpriseId } });
        if (!challenge) throw new NotAcceptableException('O desafio não pertence à empresa do usuário');

        const Createcomment = await this.prisma.comments_funnel.create({
            data: {
                userId,
                enterpriseId,
                challengeId,
                comment: comment.comment,
                context: comment.context
            }
        })
        return Createcomment
    }

    //*curtir/discurtir comentario
    async toggleLike(userId: string, comments_funnelId: string) {

        const foundId = await this.prisma.comments_funnel.findUnique({ where: { id: comments_funnelId } })
        if (!foundId) throw new NotFoundException('Id não encontrado!')

        const existing = await this.prisma.comments_funnel_Like.findUnique({
            where: { usersId_Comments_funnelId: { usersId: userId, Comments_funnelId: comments_funnelId } }
        });

        if (existing) {
            await this.prisma.comments_funnel_Like.delete({
                where: { usersId_Comments_funnelId: { usersId: userId, Comments_funnelId: comments_funnelId } },
            });
            return { curtida: false, message: 'curtida removida' };
        }

        await this.prisma.comments_funnel_Like.create({
            data: { usersId: userId, Comments_funnelId: comments_funnelId },
        });

        return { curtida: true, message: 'curtida adicionada' };
    }

    //*Filtrar por tecnologias (ao menos uma)
    async technologyFilter(challengeId: string, context: Context[]) {
        return this.prisma.comments_funnel.findMany({
            where: { challengeId, context: { in: context } },
            include: {
                users: { select: { name: true, image: true } }, // usuário que criou o comentario
                _count: { select: { Comments_funnel_Like: true } }, // conta quantos likes cada comentario tem
            }
        });
    }

    async update(id: string, userId: string, dto: UpdateCommentFunnel) {
        const exist = await this.prisma.comments_funnel.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException(`Não existe comentário com o id ${id}`)

        const checklist = await this.prisma.comments_funnel.findFirst({ where: { id, userId } })
        if (!checklist) throw new ForbiddenException('Apenas o usuario que crio o comentario pode atualiza-lo')

            console.log(dto);
            
        return this.prisma.comments_funnel.update({
            where: { id },
            data: {
                comment: dto.comment,
                context:dto.context
            }
        })
    }

}
