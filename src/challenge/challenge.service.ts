import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeStatus, typeUser } from '@prisma/client';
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
        const inicial = new Date(dto.startDate + 'T23:59:59Z');
        const final = new Date(dto.endDate + 'T23:59:59Z');
        if (!usersId) throw new BadRequestException('Usuário logado não encontrado');
        if (!enterpriseId) throw new ForbiddenException('Usuário não está associado a nenhuma empresa.');

        const challenge = await this.prisma.challenge.create({
            data: {
                ...dto, startDate: inicial, endDate: final, enterpriseId, usersId

            }
        })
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
                endDate: true,
                status: true,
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

        if (data.startDate) updateData.startDate = new Date(data.startDate + 'T23:59:59Z');
        if (data.endDate) updateData.endDate = new Date(data.endDate + 'T23:59:59Z');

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

    //*votar na etapa de pre triagem de um desafio
    async voteChallenge(
        userId: string,
        challengeId: string,
        scores: { strategicAlignment: number; innovativePotential: number; businessRelevance: number }
    ) {

        const [challenge, user] = await Promise.all([
            this.prisma.challenge.findUnique({
                where: { id: challengeId },
                select: { enterpriseId: true },
            }),
            this.prisma.users.findUnique({
                where: { id: userId },
                select: { enterpriseId: true },
            }),
        ]);

        if (!challenge) throw new NotFoundException('Desafio não encontrado.');
        if (!user) throw new NotFoundException('Usuário não encontrado.');

        // Verifica se o usuário pertence à mesma empresa do desafio
        if (challenge.enterpriseId !== user.enterpriseId) throw new ForbiddenException('Usuário não autorizado a votar neste desafio.');


        const existingVote = await this.prisma.challengeVote.findFirst({
            where: { userId, challengeId },
        });

        if (existingVote) throw new BadRequestException('Você já votou neste desafio.');


        const { strategicAlignment, innovativePotential, businessRelevance } = scores;

        if (
            strategicAlignment < 1 || strategicAlignment > 5 ||
            innovativePotential < 1 || innovativePotential > 5 ||
            businessRelevance < 1 || businessRelevance > 5
        ) {
            throw new BadRequestException('As notas devem estar entre 1 e 5.');
        }

        return this.prisma.challengeVote.create({
            data: {
                challengeId,
                userId,
                strategicAlignmentScore: strategicAlignment,
                innovativePotentialScore: innovativePotential,
                businessRelevanceScore: businessRelevance,
            },
        });
    }

    //*calculo e retorno em porcentagem da votação de pre triagem
    async calculateChallengePercentage(challengeId: string, userId: string) {
        const votes = await this.prisma.challengeVote.findMany({
            where: { challengeId },
            select: {
                strategicAlignmentScore: true,
                innovativePotentialScore: true,
                businessRelevanceScore: true,
                users: {
                    select: {
                        id:true,
                        name: true,
                        image: true
                    },
                },
            },
        });

        if (votes.length === 0) {
            return {
                percentage: 0,
                voters: [],
            };
        }

        // Soma dos votos
        const totalScore = votes.reduce(
            (sum, v) =>
                sum +
                v.strategicAlignmentScore +
                v.innovativePotentialScore +
                v.businessRelevanceScore,
            0,
        );

        //Máximo possível (3 critérios × nota 5 × número de votos)
        const maxScore = votes.length * 3 * 5;

        //Porcentagem final
        const percentage = Number(((totalScore / maxScore) * 100).toFixed(2));

        //Lista de usuários que votaram
        const voters = votes.map((v) => ({
            user: v.users,
            strategicAlignmentScore: v.strategicAlignmentScore,
            innovativePotentialScore: v.innovativePotentialScore,
            businessRelevanceScore: v.businessRelevanceScore,
        }));

        const myVote = votes.find(v => v.users.id === userId) || null;

        return { percentage, voters, myVote };
    }

    //*rota public de retornar por id
    async publicById(challengeId: string) {
        const Challengepublic = await this.prisma.challenge.findUnique({ where: { id: challengeId, visibility: 'PUBLIC' } })
        if (!Challengepublic) throw new NotFoundException('Não existe desafio publico com esse ID')
        return await this.prisma.challenge.findUnique({ where: { id: challengeId }, include: { Enterprise: { select: { name: true } } } })
    }


}
