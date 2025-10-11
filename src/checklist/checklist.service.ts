import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateChecklistItemDto } from './dto/create_checklist.dto';
import { UpdateChecklistDto } from './dto/update_checklist.dto';

@Injectable()
export class ChecklistService {
    constructor(private readonly prisma: PrismaService) { }

    //*Criar um checklist para o desafio
    async createChecklistItem(challengeId: string, dto: CreateChecklistItemDto, usersId: string) {
        // Verifica se o challenge existe
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
            select: { enterpriseId: true },
        });

        if (!challenge) {
            throw new NotFoundException('Desafio não encontrado');
        }

        // Busca o usuário e verifica se pertence à mesma empresa
        const user = await this.prisma.users.findUnique({
            where: { id: usersId },
            select: { enterpriseId: true },
        });

        if (!user) {
            throw new NotFoundException('Usuário não encontrado');
        }

        // Se o usuário não tiver empresa ou for diferente da do challenge
        if (user.enterpriseId !== challenge.enterpriseId) {
            throw new ForbiddenException(
                'Usuário não pertence à empresa responsável por este desafio',
            );
        }

        // Se tudo certo, cria o checklist
        return this.prisma.checklist.create({
            data: {
                text: dto.text,
                completed: false,
                challengeId,
                usersId,
            },
        });
    }

    //*retornar os checklist daquele desafio
    async getChecklist(challengeId: string) {
        return this.prisma.checklist.findMany({ where: { challengeId } })
    }

    //*mudar o status de completo do checklist
    async updateStatus(id: string, usersId: string) {

        const checklist = await this.exists(id, usersId)
        return this.prisma.checklist.update({
            where: { id },
            data: { completed: !checklist.completed },
        });
    }

    //*deletar um item do checklist
    async delete(id: string, usersId: string) {
        await this.exists(id, usersId)
        return this.prisma.checklist.delete({ where: { id } })
    }

    //*atualizar checklist
    async update(id: string, dto: UpdateChecklistDto, usersId: string) {
        await this.exists(id, usersId)
        return this.prisma.checklist.update({
            where: { id },
            data: {
                text: dto.text
            }
        })
    }

    //*função para verificar se usuario é autor do checklist
    async exists(id: string, usersId: string) {
        const exist = await this.prisma.checklist.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException(`Não existe checklist com o id ${id}`)

        const checklist = await this.prisma.checklist.findFirst({ where: { id, usersId } })
        if (!checklist) throw new ForbiddenException('Usuário não pertence à empresa responsável por este desafio')

        return checklist
    }
}
