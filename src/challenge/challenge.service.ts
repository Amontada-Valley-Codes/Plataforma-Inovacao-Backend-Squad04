import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { UpdateStatusDto } from './dto/update_status.dto';
import { ChallengeArea, ChallengeStatus, ProblemSolved, segment, Startup, TechnologyUsed, typeUser } from '@prisma/client';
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
        if (!enterpriseId) throw new ForbiddenException('Usuário não está associado a nenhuma empresa.');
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


    // ===============================
    // MAPA DE RELEVÂNCIA PARA DESAFIOS
    // ===============================
    // Este mapa define, para cada área de desafio (`ChallengeArea`):
    // - Quais segmentos de startups são mais relevantes
    // - Quais problemas resolvidos são relevantes
    // - Quais tecnologias são importantes
    // Ele será usado para calcular a "aderência" de cada startup automaticamente.
    private challengeMap: Record<ChallengeArea, {
        segments: segment[],             // Segmentos de startups compatíveis com a área
        problems: ProblemSolved[],       // Problemas resolvidos pelas startups que se encaixam
        technologies: TechnologyUsed[]   // Tecnologias usadas pelas startups relevantes
    }> = {
            TECHNOLOGY: {
                segments: [segment.TECHNOLOGY, segment.FINANCE, segment.EDUCATION],
                problems: [ProblemSolved.FINANCE, ProblemSolved.OTHER, ProblemSolved.BUSINESS],
                technologies: [TechnologyUsed.AI, TechnologyUsed.IOT, TechnologyUsed.CLOUD, TechnologyUsed.BIG_DATA],
            },
            HEALTH: {
                segments: [segment.HEALTH, segment.ADMINISTRATIVE, segment.EDUCATION],
                problems: [ProblemSolved.HEALTHCARE, ProblemSolved.SOCIAL],
                technologies: [TechnologyUsed.BIOTECH, TechnologyUsed.AI, TechnologyUsed.MOBILE],
            },
            EDUCATION: {
                segments: [segment.EDUCATION, segment.TECHNOLOGY],
                problems: [ProblemSolved.EDUCATION],
                technologies: [TechnologyUsed.AI, TechnologyUsed.BIG_DATA, TechnologyUsed.MOBILE],
            },
            ENVIRONMENT: {
                segments: [segment.TECHNOLOGY, segment.ADMINISTRATIVE, segment.AGRICULTURE],
                problems: [ProblemSolved.ENVIRONMENT, ProblemSolved.ENERGY],
                technologies: [TechnologyUsed.IOT, TechnologyUsed.BIG_DATA, TechnologyUsed.ROBOTICS],
            },
            BUSINESS: {
                segments: [segment.FINANCE, segment.ADMINISTRATIVE, segment.TECHNOLOGY],
                problems: [ProblemSolved.FINANCE, ProblemSolved.BUSINESS],
                technologies: [TechnologyUsed.BIG_DATA, TechnologyUsed.CLOUD, TechnologyUsed.BLOCKCHAIN],
            },
            SOCIAL: {
                segments: [segment.EDUCATION, segment.TOURISM, segment.ADMINISTRATIVE],
                problems: [ProblemSolved.SOCIAL, ProblemSolved.OTHER],
                technologies: [TechnologyUsed.AI, TechnologyUsed.VR_AR],
            },
            ENGINEERING: {
                segments: [segment.TECHNOLOGY, segment.SECURITY, segment.MANUFACTURING],
                problems: [ProblemSolved.TRANSPORT, ProblemSolved.OTHER],
                technologies: [TechnologyUsed.IOT, TechnologyUsed.ROBOTICS, TechnologyUsed.CYBERSECURITY],
            },
            AGRICULTURE: {
                segments: [segment.AGRICULTURE, segment.TOURISM],
                problems: [ProblemSolved.ENVIRONMENT, ProblemSolved.OTHER],
                technologies: [TechnologyUsed.IOT, TechnologyUsed.BIG_DATA, TechnologyUsed.ROBOTICS],
            },
            DESIGN: {
                segments: [segment.DESIGN, segment.TOURISM, segment.ADMINISTRATIVE],
                problems: [ProblemSolved.OTHER],
                technologies: [TechnologyUsed.AI, TechnologyUsed.VR_AR, TechnologyUsed.MOBILE],
            },
            OTHER: {
                segments: [segment.ADMINISTRATIVE, segment.SECURITY],
                problems: [ProblemSolved.OTHER],
                technologies: [TechnologyUsed.OTHER],
            },
        };

    //* MÉTODO PARA SUGERIR STARTUPS
    // Este método recebe o ID do desafio e retorna uma lista de startups
    // mais aderentes, ordenadas pelo score de compatibilidade.
    // O score é calculado automaticamente usando o `challengeMap`.
    async suggestStartups(challengeId: string, enterpriseId: string) {
        //Buscar desafio pelo ID
        const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } });
        if (!challenge) throw new NotFoundException('Desafio não encontrado');
        const relation = await this.prisma.challenge.findFirst({ where: { id: challengeId, enterpriseId } })
        if (relation) throw new ForbiddenException('Usuário não faz parte da empresa criadora do desafio!')
        // 2️⃣ Buscar startups aprovadas
        // Selecionamos apenas os campos que precisamos para exibir e calcular score
        const startups = await this.prisma.startup.findMany({
            where: { status: 'REVIEW' }, // só startups em revisão/ativas
            select: {
                name: true,
                profileImage: true,
                email: true,
                technologies_used: true,
                industry_segment: true,
                problems_solved: true,
            },
        });

        // 3️⃣ Calcular score de aderência para cada startup
        const scored = startups.map(startup => {
            let score = 0;
            const map = this.challengeMap[challenge.area]; // pegar regras da área do desafio

            //Segmento: +3 pontos se o segmento da startup estiver no mapa
            const scoreSegment = map.segments.includes(startup.industry_segment) ? 3 : 0;
            score += scoreSegment;

            //Problemas resolvidos: +2 pontos por cada problema compatível
            const matchingProblems = startup.problems_solved.filter(p => map.problems.includes(p));
            const scoreProblems = matchingProblems.length * 2;
            score += scoreProblems;

            //Tecnologias: +1 ponto por cada tecnologia compatível
            const matchingTech = startup.technologies_used.filter(t => map.technologies.includes(t));
            const scoreTech = matchingTech.length;
            score += scoreTech;

            // //Log detalhado para debug
            // console.log(
            //     `Startup: ${startup.name}`,
            //     `Segment score: ${scoreSegment}`,
            //     `Problems matched: ${matchingProblems.join(', ') || 'Nenhum'} => ${scoreProblems} pts`,
            //     `Technologies matched: ${matchingTech.join(', ') || 'Nenhuma'} => ${scoreTech} pts`,
            //     `Total score: ${score}`
            // );

            return { startup, score };
        });


        //Ordenar startups pelo score (do maior para o menor) e pegar top N
        const topStartups = scored
            .sort((a, b) => b.score - a.score)
            .slice(0, 5) // pegar as 5 mais aderentes
        // .map(s => s.startup); //se quiser trazer o score junto, comenta essa linha

        return topStartups;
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
    async calculateChallengePercentage(challengeId: string) {
        const votes = await this.prisma.challengeVote.findMany({
            where: { challengeId },
            select: {
                strategicAlignmentScore: true,
                innovativePotentialScore: true,
                businessRelevanceScore: true,
                users: {
                    select: {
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
        const voters = votes.map((v) => v.users);

        return { percentage, voters };
    }

    //*rota public de retornar por id
    async publicById(challengeId: string) {
        const Challengepublic = await this.prisma.challenge.findUnique({ where: { id: challengeId, visibility: 'PUBLIC' } })
        if (!Challengepublic) throw new NotFoundException('Não existe desafio publico com esse ID')
        return await this.prisma.challenge.findUnique({ where: { id: challengeId }, include: { Enterprise: { select: { name: true } } } })
    }
}
