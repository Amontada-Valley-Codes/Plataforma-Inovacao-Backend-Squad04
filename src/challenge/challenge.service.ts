import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeStatus } from '@prisma/client';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';
import { MailerService } from 'src/mail/MailerService.service';

@Injectable()
export class ChallengeService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly mailerService: MailerService
    ) { }

    //*cria um novo desafio
    async createChallenge(dto: createChallengeDto, enterpriseId: string, usersId: string) {

        if (!usersId) throw new BadRequestException('Usuário logado não encontrado');
        const existName = await this.prisma.challenge.findUnique({ where: { name: dto.name } })
        if (existName) throw new ConflictException('Desafio com esse nome já existe.')

        const challenge = await this.prisma.challenge.create({
            data: {
                ...dto, enterpriseId, usersId

            }
        })
      // Busca todos os usuários da empresa
    const users = await this.prisma.users.findMany({
        where: { enterpriseId },
        select: { email: true, name: true } // pega apenas o e-mail (e opcionalmente o nome)
    });

    // Envia e-mail para cada usuário
    await Promise.all(
        users.map(user =>
            this.mailerService.sendMail({
                to: user.email,
                subject: `Novo desafio: ${challenge.name}`,
                text: `Olá ${user.name}, o desafio "${challenge.name}" foi criado na sua empresa!`,
            }).catch(err => console.error(`Erro ao enviar e-mail para ${user.email}:`, err.message))
        )
    );

        return challenge;

    }


    //*retorna só os desafios com visibilidade PUBLIC
    async challengePublic() {
        return this.prisma.challenge.findMany({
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
    async findAll(enterpriseId: string) {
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
    async findChallenge(id: string, enterpriseId: string) {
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
    async updateChallenge(id: string, data: UpdateChallengeDto, enterpriseId: string) {
        const exist = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            },
        })
        if (!exist) throw new NotFoundException('Sua empresa não tem um desafio com este ID!')
        return await this.prisma.challenge.update({
            where: { id },
            data: {
                ...data
            }
        })
    }

    //*retorna por status do kaban/funil
    async returnChallengeStatus(status: ChallengeStatus, enterpriseId: string) {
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
