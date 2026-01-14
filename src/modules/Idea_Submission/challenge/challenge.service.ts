import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeStatus, typeUser } from '@prisma/client';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';
import { MailerService } from 'src/Common/mail/MailerService.service';

@Injectable()
export class ChallengeService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly mailerService: MailerService
    ) { }

    //*cria um novo desafio
    async createChallenge(dto: createChallengeDto, enterpriseId: string, usersId: string) {
        if (!usersId) throw new BadRequestException('Usuário logado não encontrado');
        if (!enterpriseId) throw new ForbiddenException('Usuário não está associado a nenhuma empresa.');

        // REMOVE strategicObjectiveIds do DTO
        const { strategicObjectiveIds, ...challengeData } = dto;

        const challenge = await this.prisma.challenge.create({
            data: {
                ...challengeData, // ✅ agora só campos válidos do Challenge
                enterpriseId,
                usersId,

                strategicObjective: {
                    create: strategicObjectiveIds.map((id) => ({
                        strategicObjective: {
                            connect: { id },
                        },
                    })),
                },
            },
            include:{
                strategicObjective: {
                    select: {
                        strategicObjective: {
                            select: {
                                id: true,
                                title: true,
                                description: true,
                            }
                        },
                    }
                }
            }
        });

        // Busca todos os usuários da empresa
        const users = await this.prisma.users.findMany({
            where: { enterpriseId },
            select: { email: true, name: true } // pega apenas o e-mail (e opcionalmente o nome)
        });

        // Envia e-mail para cada usuário
        // await Promise.all(
        //     users.map(user =>
        //         this.mailerService.sendMail({
        //             to: user.email,
        //             subject: `Novo desafio: ${challenge.name}`,
        //             text: `Olá ${user.name}, o desafio "${challenge.name}" foi criado na sua empresa!`,
        //         }).catch(err => console.error(`Erro ao enviar e-mail para ${user.email}:`, err.message))
        //     )
        // );

        return challenge;

    }


    //*retorna só os desafios com visibilidade PUBLIC
    async challengePublic() {
        return this.prisma.challenge.findMany({
            where: { visibility: 'PUBLIC' },
            select: {
                id: true,
                name: true,
                status: true,
                createdAt: true,
                visibility: true,
                Enterprise: {
                    select: {
                        name: true
                    }
                }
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
                where: {
                    status: {
                        not: {
                            in: ["APPROVE", "DISAPPROVE"],
                        },
                    },
                },
                include: {
                    Users: {
                        select: {
                            name: true,
                            image: true
                        },
                    }
                }
            });
        }
        const challenges = await this.prisma.challenge.findMany({
            where: {
                enterpriseId,
                status: {
                    not: {
                        in: ["APPROVE", "DISAPPROVE"],
                    },
                },
            },
            include: {
                Users: {
                    select: {
                        name: true,
                        image: true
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
            return this.prisma.challenge.findUnique({ where: { id }, include: { Users: { select: { name: true } } } });
        }

        const exist = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,

            }, include: { Users: { select: { name: true } } }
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

        const updateData: any = { ...data };

        // if (data.startDate) updateData.startDate = new Date(data.startDate + 'T23:59:59Z');
        // if (data.endDate) updateData.endDate = new Date(data.endDate + 'T23:59:59Z');

        return await this.prisma.challenge.update({
            where: { id },
            data: updateData,
        });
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

    //*altera a visibilidade do desafio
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

    //*Retorna um historico dos desafio(aprovados e negados)
    async historical(enterpriseId: string, TypeUser: typeUser) {
        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.challenge.findMany({
                where: {
                    status: {
                        in: ["APPROVE", "DISAPPROVE"],
                    },
                }
            });
        }
        return this.prisma.challenge.findMany({
            where: {
                enterpriseId,
                status: {
                    in: ["APPROVE", "DISAPPROVE"],
                },
            },
        });
    }

    //*trás o historico individual do usuario
    async historialByUser(usersId: string) {
        const exist = await this.prisma.users.findUnique({ where: { id: usersId } })
        if (!exist) throw new NotFoundException('usuario não encontrado')

        return this.prisma.challenge.findMany({
            where: {
                usersId,
                status: {
                    in: ["APPROVE", "DISAPPROVE"],
                },
            }
        })
    }

    async deletar(id: string) {
        const exist = await this.prisma.challenge.findUnique({ where: { id } })
        if (!exist) throw new NotFoundException(`Desafio com id ${id} não foi encontrado`)
        return this.prisma.challenge.delete({ where: { id } })
    }


    //*rota public de retornar por id
    async publicById(challengeId: string) {
        const Challengepublic = await this.prisma.challenge.findUnique({ where: { id: challengeId, visibility: 'PUBLIC' } })
        if (!Challengepublic) throw new NotFoundException('Não existe desafio publico com esse ID')
        return await this.prisma.challenge.findUnique({ where: { id: challengeId }, include: { Enterprise: { select: { name: true } } } })
    }


}
