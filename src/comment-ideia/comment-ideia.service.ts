import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CommentIdeiaService {
    constructor(private readonly prisma: PrismaService) { }

    async create(comment_ideia: string, ideiaId: string, userId: string) {
        const exist = await this.prisma.ideia.findUnique({ where: { id: ideiaId } })
        if (!exist) throw new NotFoundException(`Não existe ideia com este ID ${ideiaId}`)

        const comment = await this.prisma.comment_ideia.create({
            data: {
                comment: comment_ideia,
                userId,
                ideiaId
            }
        })

        return comment
    }
}
