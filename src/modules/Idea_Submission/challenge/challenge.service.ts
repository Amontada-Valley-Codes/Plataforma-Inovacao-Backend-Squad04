import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeArea, ChallengeStatus, CompanySector, Prisma, typeUser } from '@prisma/client';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';
import { MailerService } from 'src/Common/mail/MailerService.service';
import { UpdateChallengeStrategicObjectiveDto } from './dto/update_strategicObjective';
import { paginatedChallengesDto } from './dto/paginated-challenges.dto';
import { UniqueIdentifierService } from 'src/Common/unique-identifier/unique-identifier.service';
import { ChallengeFunnelService } from './challenge-funnel.service';

@Injectable()
export class ChallengeService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly mailerService: MailerService,
        private readonly UniqueIdentifierModule: UniqueIdentifierService,
        private readonly ChallengeFunnelService: ChallengeFunnelService,
    ) { }

    //*cria um novo desafio
    async createChallenge(dto: createChallengeDto, enterpriseId: string, usersId: string) {
        if (!usersId) throw new BadRequestException('Usuário logado não encontrado');
        if (!enterpriseId) throw new ForbiddenException('Usuário não está associado a nenhuma empresa.');

        // REMOVE strategicObjectiveIds do DTO
        const { strategicObjectiveIds, ...challengeData } = dto;

        const user = await this.prisma.users.findUnique({
            where: { id: usersId }
        })
        if (!user) throw new NotFoundException('Usuario não encontrato')
        if (!user.sector) throw new NotFoundException('Area do Usuario não definido')


        const foundStrategicObjectives = await this.prisma.strategicObjective.findMany({
            where: {
                id: {
                    in: strategicObjectiveIds, // string[]
                },
            },
        });
        if (foundStrategicObjectives.length !== strategicObjectiveIds.length) {
            throw new BadRequestException(
                'Um ou mais StrategicObjectives não foram encontrados',
            );
        }

        const form = await this.prisma.formTemplateVersion.findFirst({
            where: {
                isActive: true
            }
        })
        if (!form) throw new NotFoundException('Nenhum formulario foi criado!')

        const idUnique = await this.UniqueIdentifierModule.generateCompanyIdentifier(enterpriseId)


        // cria uma nova data baseada em hoje
        const today = new Date();
        const endDate = new Date(today);
        endDate.setMonth(endDate.getMonth() + 3);

        const challenge = await this.prisma.challenge.create({
            data: {
                ideaIdentifier: idUnique,
                ...challengeData,
                proponentName: user.name,
                proponentEmail: user.email,
                proponentArea: user.sector,
                enterpriseId,
                usersId,
                endDate,
                strategicObjective: {
                    create: strategicObjectiveIds.map((id) => ({
                        strategicObjective: {
                            connect: { id },
                        },
                    })),
                },
            },
            include: {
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

        await this.prisma.challengeForm.upsert({
            where: {
                challengeId_versionId: {
                    challengeId: challenge.id,
                    versionId: form.id,
                },
            },
            create: {
                challengeId: challenge.id,
                versionId: form.id,
                formTemplateId: form.templateId,
            },
            update: {}, // não faz nada se já existir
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
                        id: true,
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
                    },
                    strategicObjective: {
                        include: {
                            strategicObjective: true
                        }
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
                },
                strategicObjective: {
                    include: {
                        strategicObjective: true
                    }
                }
            }
        })
        return challenges
    }

    async findPaginated(query: paginatedChallengesDto, enterpriseId: string, typeUser: typeUser) {
        const { page = 1, limit = 10, status, sector, search, orderBy = 'createdAt', orderDirection = 'desc' } = query;

        const where = {
            AND: [
                typeUser !== 'ADMINISTRATOR'
                    ? { enterpriseId: enterpriseId }
                    : {},

                status ? { status } : {},
                sector ? { proponentArea: sector } : {},
                search ? {
                    OR: [
                        { name: { contains: search, mode: 'insensitive' as const } },
                        { proponentName: { contains: search, mode: 'insensitive' as const } },
                    ],
                } : {},
            ]
        };

        const [data, total] = await Promise.all([
            this.prisma.challenge.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { [orderBy]: orderDirection },
                include: {
                    Users: {
                        select: {
                            name: true,
                            image: true
                        },
                    },
                    strategicObjective: {
                        include: {
                            strategicObjective: true
                        }
                    },
                    Enterprise: {
                        select: {
                            name: true,
                        }
                    }
                }
            }),
            this.prisma.challenge.count({ where }),
        ]);

        return {
            data,
            meta: {
                total,
                page,
                limit,
                lastPage: Math.ceil(total / limit),
            },
        };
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

            }, include: { Users: { select: { name: true } }, Enterprise: { select: { name: true } } }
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

        const {
            strategicObjectiveIds,
            ...rest
        } = data;

        return await this.prisma.$transaction(async (tx) => {

            const updateData: Prisma.ChallengeUpdateInput = {
                ...rest,
            };

            if (strategicObjectiveIds !== undefined) {
                updateData.strategicObjective = {
                    // 1. Removemos todos os vínculos atuais para este desafio
                    deleteMany: {},
                    // 2. Criamos os novos vínculos apontando para os IDs dos objetivos
                    create: strategicObjectiveIds.map(objId => ({
                        strategicObjective: {
                            connect: { id: objId }
                        }
                    })),
                };
            }

            return await tx.challenge.update({
                where: { id },
                data: updateData,
            });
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
        const challenge = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            }
        });

        if (challenge === null) throw new NotFoundException('Sua empresa não tem um desafio com este ID!')

        return await this.prisma.challenge.update({
            where: { id },
            data: {
                status: updateStatusDto.status
            }
        })
    }

    async advanceChallengeStage(id: string, updateStatusDto: UpdateStatusDto, enterpriseId: string, users) {
        const challenge = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            },
            include: {
                strategicObjective: true,
                Ideia: true,
                checklist: true,
                experimentation: {
                    include: {
                        poc: true,
                    }
                },
                Comments_funnel: true,
                Match: true,
                Tag: true,
                preScreenings: true,
                forms: true,
                DetailedScreening: {
                    include: {
                        immersionDocument: true,
                        conceptionDocument: true,
                    }
                },
                MvpCanvas: true,
                buyMaterializations: true,
                sponsor: true,
                statusReports: true,
                preScreeningDecisions: true,
                solutionScales: true,
                Enterprise: true,
                Users: true,
            },
        });

        if (challenge === null) throw new NotFoundException('Sua empresa não tem um desafio com este ID!')


        await this.ChallengeFunnelService.validateTransition(
            challenge,
            challenge.status,
            updateStatusDto.status,
            users,
        );
        // console.log(challenge)

        return await this.prisma.challenge.update({
            where: { id },
            data: {
                status: updateStatusDto.status
            }
        })
    }


    async returnChallengeStep(id: string, dto: UpdateStatusDto, enterpriseId: string) {
        const challenge = await this.prisma.challenge.findFirst({
            where: {
                id,
                enterpriseId,
            },
        })
        if (challenge === null) throw new NotFoundException('Sua empresa não tem um desafio com este ID!')


        return await this.prisma.challenge.update({
            where: { id },
            data: {
                status: dto.status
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

    //*Retorna um historico dos desafio(aprovados,negados e backlog)
    async historical(enterpriseId: string, TypeUser: typeUser) {
        if (!enterpriseId) {
            if (TypeUser !== typeUser.ADMINISTRATOR) {
                throw new ForbiddenException('Acesso negado');
            }
            return this.prisma.challenge.findMany({
                where: {
                    status: {
                        in: ["APPROVE", "DISAPPROVE", "FUTURE_BACKLOG"], //acesso geral
                    },
                }
            });
        }
        return this.prisma.challenge.findMany({
            where: {
                enterpriseId,
                status: {
                    in: ["APPROVE", "DISAPPROVE", "FUTURE_BACKLOG"],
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

    //* rota para filtrar por area
    async filterByArea(involvedAreas: CompanySector, enterpriseId: string | null, TypeUser: typeUser) {
        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado');
        return this.prisma.challenge.findMany({
            where: {
                involvedAreas: {
                    has: involvedAreas,
                },
                ...(enterpriseId && { enterpriseId }),
                status: 'PRE_SCREENING'
            },
        })
    }

    //*rota para filtrar por objetivo estratégico
    async filterByStrategicObjective(ids: string, enterpriseId: string | null, TypeUser: typeUser) {
        const strategicObjectiveIds = ids
            .split(',')
            .map(id => id.trim())

        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado');

        return this.prisma.challenge.findMany({
            where: {
                strategicObjective: {
                    some: {
                        strategicObjective: {
                            id: {
                                in: strategicObjectiveIds,
                            },
                        },
                    },
                },
                ...(enterpriseId && { enterpriseId }),
                status: 'PRE_SCREENING'
            },
        });
    }

    //*rota para filtrar por data de criação
    async filterByDate(Start_Date: string, End_Date: string, enterpriseId: string | null, TypeUser: typeUser) {
        const [Start_year, Start_month, Start_day] = Start_Date.split('-').map(Number);
        const [End_year, End_month, End_day] = End_Date.split('-').map(Number);

        if (!Start_day || !Start_month || !Start_year) throw new BadRequestException('Formato de data inicial inválida. Use YYYY-MM-DD');
        if (!End_day || !End_month || !End_year) throw new BadRequestException('Formato de data final inválida. Use YYYY-MM-DD');

        const startOfDay = new Date(Start_year, Start_month - 1, Start_day, 0, 0, 0, 0);
        const endOfDay = new Date(End_year, End_month - 1, End_day, 23, 59, 59, 999);

        if (isNaN(startOfDay.getTime()) || isNaN(endOfDay.getTime())) throw new BadRequestException('Data inválida');
        if (startOfDay > endOfDay) throw new BadRequestException('A data inicial não pode ser maior que a data final');
        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado');

        return this.prisma.challenge.findMany({
            where: {
                createdAt: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
                ...(enterpriseId && { enterpriseId }),
                status: 'PRE_SCREENING'
            },
        });
    }

    //*rota para filtrar por palavra chave
    async searchByKeyword(keyword: string, enterpriseId: string | null, TypeUser: typeUser) {
        if (!enterpriseId && TypeUser !== typeUser.ADMINISTRATOR) throw new ForbiddenException('Acesso negado');

        return this.prisma.challenge.findMany({
            where: {
                OR: [
                    {
                        name: {
                            contains: keyword,
                            mode: 'insensitive',
                        },
                    },
                    {
                        problemDescription: {
                            contains: keyword,
                            mode: 'insensitive',
                        },
                    },
                    {
                        problemRelevance: {
                            contains: keyword,
                            mode: 'insensitive',
                        },
                    },
                ],
                ...(enterpriseId && { enterpriseId }),
                status: 'PRE_SCREENING'
            },
        });
    }

    //*rota para atualizar apenas o objetivo estrategico
    async updateStrategicObjectives(challengeId: string, strategicObjectiveIds: string[]) {
        //Verifica se o desafio existe
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
        });

        if (!challenge) {
            throw new NotFoundException('Desafio não encontrado.');
        }

        //Verifica se os objetivos estratégicos existem
        const objectives = await this.prisma.strategicObjective.findMany({
            where: {
                id: {
                    in: strategicObjectiveIds,
                },
            },
            select: { id: true },
        });

        //Compara quantidade
        if (objectives.length !== strategicObjectiveIds.length) {
            throw new BadRequestException(
                'Um ou mais objetivos estratégicos não foram encontrados.',
            );
        }
        return this.prisma.challenge.update({
            where: { id: challengeId },
            data: {
                strategicObjective: {
                    deleteMany: {}, // remove todos os vínculos
                    create: strategicObjectiveIds.map(id => ({
                        strategicObjective: {
                            connect: { id }
                        }
                    }))
                },
                status: 'PRE_SCREENING'
            },
            include: {
                strategicObjective: {
                    select: {
                        strategicObjective: true
                    }
                }
            }
        })
    }

    async findDetails(
        challengeId: string,
        enterpriseId: string | null,
        userType: typeUser,
    ) {
        if (!enterpriseId && userType !== typeUser.ADMINISTRATOR) {
            throw new ForbiddenException('Acesso negado');
        }

        const challenge = await this.prisma.challenge.findFirst({
            where: {
                id: challengeId,
            },
            select: {
                name: true,
                problemDescription: true,

                Users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },

                forms: {
                    select: {
                        id: true,

                        version: {
                            select: {
                                questions: {
                                    orderBy: { order: 'asc' },
                                },
                            },
                        },

                        responses: {
                            include: {
                                answers: {
                                    select: {
                                        value: true
                                    }
                                }
                            },
                        }
                    },
                },
            },
        });


        if (!challenge) {
            throw new NotFoundException('Desafio não encontrado');
        }

        return challenge;
    }

    async findChallengeFull(id: string, enterpriseId: string, TypeUser: typeUser) {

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
            },
            include: {
                // Usuário criador / proponente
                Users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        type_user: true,
                    },
                },

                // Empresa
                Enterprise: true,

                // Objetivos estratégicos
                strategicObjective: {
                    include: {
                        strategicObjective: true,
                    },
                },

                // Ideias + likes + comentários
                // Ideia: {
                //     include: {
                //         users: {
                //             select: { id: true, name: true },
                //         },
                //         IdeaLike: {
                //             include: {
                //                 Users: {
                //                     select: { id: true, name: true },
                //                 },
                //             },
                //         },
                //         Comment_ideia: {
                //             include: {
                //                 users: {
                //                     select: { id: true, name: true },
                //                 },
                //             },
                //         },
                //     },
                // },

                // Checklist
                // checklist: {
                //     include: {
                //         Users: {
                //             select: { id: true, name: true },
                //         },
                //     },
                // },

                // Comentários do funil + likes
                Comments_funnel: {
                    include: {
                        users: {
                            select: { id: true, name: true },
                        },
                        enterprise: true,
                        Comments_funnel_Like: {
                            include: {
                                Users: {
                                    select: { id: true, name: true },
                                },
                            },
                        },
                    },
                    orderBy: { timestap: 'desc' },
                },

                // Match + Startup + Enterprise
                Match: {
                    include: {
                        Startup: true,
                        Enterprise: true,
                    },
                },

                // Tags
                // Tag: {
                //     include: {
                //         users: {
                //             select: { id: true, name: true },
                //         },
                //     },
                // },

                // Pré-triagem
                preScreenings: true,

                // Decisões da pré-triagem
                preScreeningDecisions: {
                    include: {
                        users: {
                            select: { id: true, name: true },
                        },
                    },
                },

                // Triagem detalhada
                DetailedScreening: {
                    include: {
                        immersionDocument: {
                            include: {
                                problemTree: {
                                    include: {
                                        children: true,
                                    },
                                },
                                mapEmpathies: true,
                            },
                        },
                        conceptionDocument: true,
                        Enterprise: true,
                    },
                },

                // Formulários
                forms: {
                    include: {
                        formTemplate: true,
                        version: {
                            include: {
                                questions: {
                                    include: {
                                        responses: true,
                                    },
                                },
                            },
                        },
                        responses: {
                            include: {
                                answers: {
                                    include: {
                                        question: true,
                                    },
                                },
                            },
                        },
                    },
                },

                // MVP Canvas + KPIs + liberações
                MvpCanvas: {
                    include: {
                        kpis: {
                            include: {
                                poCIndicators: true,
                            },
                        },
                        ReleaseExperimentation: {
                            include: {
                                user: {
                                    select: { id: true, name: true },
                                },
                            },
                        },
                    },
                },

                // Experimentação + PoC + hipóteses + indicadores + relatório
                experimentation: {
                    include: {
                        poc: {
                            include: {
                                pocHypotheses: true,
                                poCIndicators: {
                                    include: {
                                        kpi: true,
                                    },
                                },
                                pocResultReports: true,
                            },
                        },
                    },
                },

                // Materialização
                buyMaterializations: true,

                // Sponsor
                sponsor: {
                    include: {
                        sponsor: {
                            select: { id: true, name: true, email: true },
                        },
                    },
                },

                // Status Reports + histórico de email
                statusReports: {
                    include: {
                        StatusReportEmailHistory: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },

                // Histórico completo do desafio (auditoria)
                // challengeHistory: {
                //     include: {
                //         user: {
                //             select: { id: true, name: true },
                //         },
                //     },
                //     orderBy: { changedAt: 'desc' },
                // },

                // Escala da solução
                solutionScales: {
                    include: {
                        stakeholders: {
                            select: { id: true, name: true, email: true },
                        },
                    },
                },
            },
        });
        if (!exist) throw new NotFoundException('Desafio não encontrados!')
        return exist
    }

    async createEndDate(challengeId: string, endDate: Date) {
        const challenge = await this.prisma.challenge.findUnique({
            where: { id: challengeId },
        });

        if (!challenge) {
            throw new NotFoundException('Desafio não encontrado');
        }

        if (endDate < new Date()) {
            throw new BadRequestException('A data final não pode ser no passado');
        }

        return await this.prisma.challenge.update({
            where: { id: challengeId },
            data: { endDate },
        });
    }

    async gantt(enterpriseId: string) {
        const challenge = await this.prisma.challenge.findMany({
            where: {
                enterpriseId,
                endDate: { not: null },
            },
            select: {
                id: true,
                ideaIdentifier: true,
                name: true,
                problemDescription: true,
                status: true,
                createdAt: true,
                endDate: true
            },
            orderBy: {
                createdAt: 'asc',
            },
        })
        return challenge
    }

    async getChallengesCountByStage(enterpriseId: string) {
        const data = await this.prisma.challenge.groupBy({
            by: ['status'],
            where: {
                enterpriseId,
            },
            _count: {
                status: true,
            },
            orderBy: {
                status: 'asc',
            },
        });

        return data.map(item => ({
            stage: item.status,
            total: item._count.status,
        }));
    }


    async finalReport(id: string) {
        const verify = await this.prisma.challenge.findUnique({ where: { id } })
        if (!verify) throw new NotFoundException("Challenge com esse id não existe")

        const allowedStatus = ['APPROVE', 'DISAPPROVE']

        if (!allowedStatus.includes(verify.status)) {
            throw new BadRequestException(
                'O relatório final só pode ser acessado quando o desafio estiver aprovado ou desaprovado'
            )
        }

        return this.prisma.challenge.findUnique({
            where: { id },
            include: {
                buyMaterializations: true,
                MvpCanvas: true, preScreenings: true,
                experimentation: {
                    include: {
                        poc: {
                            include: {
                                pocHypotheses: true, poCIndicators: true, pocResultReports: true
                            }
                        }
                    }
                },
                DetailedScreening: {
                    include: {
                        conceptionDocument: true, immersionDocument: { include: { mapEmpathies: true, problemTree: true } }
                    }
                },

            }
        })
    }
    async getHistory(challengeId: string) {
        const logs = await this.prisma.challengeHistory.findMany({
            where: {
                challengeId: challengeId
            },
            include: { user: { select: { name: true } } },
            orderBy: { changedAt: 'desc' }
        });

        return logs.map(log => {
            let changes: any = null;

            if (log.action === 'DELETE') {
                changes = this.formatCreateData(log.oldData);
            } else if (log.action === 'CREATE') {
                changes = this.formatCreateData(log.newData);
            } else {
                changes = this.calculateDiff((this.formatUpdateData(log.oldData)), (this.formatUpdateData(log.newData)))
            }

            return {
                id: log.id,
                date: log.changedAt,
                author: log.user?.name || 'Sistema',
                action: log.action,
                entity: log.entity,
                changes: changes
            };
        });

    }

    private formatCreateData(newData: any) {
        if (!newData) return null;
        const cleanData = { ...newData };

        const fieldsToRemove = ['id', 'createdAt', 'updatedAt', 'challengeId', 'usersId', 'enterpriseId'];
        fieldsToRemove.forEach(field => delete cleanData[field]);

        Object.keys(cleanData).forEach(key => {
            if (cleanData[key] === null || cleanData[key] === undefined) {
                delete cleanData[key];
            }
        });

        return cleanData;
    }
    private formatUpdateData(newData: any) {
        if (!newData) return null;
        const cleanData = { ...newData };
        delete cleanData.updatedAt;
        return cleanData;
    }
    private calculateDiff(oldData: any, newData: any) {
        if (!oldData || !newData) return null;
        const diff = {};
        Object.keys(newData).forEach(key => {
            if (JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])) {
                diff[key] = { from: oldData[key], to: newData[key] };
            }
        });
        return diff;
    }
}
