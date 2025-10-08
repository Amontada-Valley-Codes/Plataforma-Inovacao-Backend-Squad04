import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeStatus, typeUser } from '@prisma/client';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';

@Injectable()
export class ChallengeService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria um novo desafio
    async createChallenge(dto: createChallengeDto, enterpriseId: string, usersId: string) {

        if (!usersId) throw new BadRequestException('Usuário logado não encontrado');
        if (!enterpriseId) throw new ForbiddenException('Usuário não está associado a nenhuma empresa.');
        const existName = await this.prisma.challenge.findUnique({ where: { name: dto.name } })
        if (existName) throw new ConflictException('Desafio com esse nome já existe.')

        return this.prisma.challenge.create({
            data: {
                ...dto, enterpriseId, usersId
            }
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
                visibility: true
            }
        })
    }

    //*retorna todos os desafios(da empresa)
    async findAll(enterpriseId: string, TypeUser: typeUser) {
        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.challenge.findMany({
                include: {
                    Users: {
                        select: {
                            name: true,
                        },
                    }
                }
            });
        }
        const challenges = await this.prisma.challenge.findMany({
            where: { enterpriseId },
            include: {
                Users: {
                    select: {
                        name: true,
                    },
                }
            }
        })
        return challenges
    }


    //*Retorna um desafio pelo ID
    async findChallenge(id: string, enterpriseId: string, TypeUser: typeUser) {

        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.challenge.findUnique({ where: { id } });
        }

        const exist = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            },
        })
        if (exist === null) throw new NotFoundException('detalhes de desafio não foram encontrados!')
        return exist
    }

    //*atualiza um desafio
    async updateChallege(id: string, data: UpdateChallengeDto, enterpriseId: string, usersId: string) {
        const exist = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
                usersId
            },
        })
        if (!exist) throw new ForbiddenException('Apenas o usuário que criou o desafio pode atualizá-lo!');
        return await this.prisma.challenge.update({
            where: { id },
            data: {
                ...data
            }
        })
    }

    //*retorna por status do kaban/funil
    async returnChallengeStatus(status: ChallengeStatus, enterpriseId: string, TypeUser: typeUser) {
        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.challenge.findMany({ where: { status } });
        }
        return await this.prisma.challenge.findMany({ where: { status, enterpriseId } })
    }

    //*atualizar o status (quando o user arrastar o card)
    async putStatus(id: string, updateStatusDto: UpdateStatusDto, enterpriseId: string) {
        const exist = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            },
        })
        if (exist === null) throw new NotFoundException('Sua empresa não tem um desafio com este ID!')
        return await this.prisma.challenge.update({
            where: { id },
            data: {
                status: updateStatusDto.status
            }
        })
    }

    async putVisibility(id: string, updateVisibility: UpdateVisibilityDto, enterpriseId: string) {
        const exist = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            },
        })
        if (exist === null) throw new NotFoundException('Sua empresa não tem um desafio com este ID!')
        return await this.prisma.challenge.update({
            where: { id },
            data: {
                visibility: updateVisibility.visibility
            }
        })
    }
}
