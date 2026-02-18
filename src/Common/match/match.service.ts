import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ChallengeArea, CompanySector, ProblemSolved, segment, TechnologyUsed } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MatchService {
    constructor(private readonly prisma: PrismaService) { }

    private unique<T>(arr: T[]): T[] {
        return [...new Set(arr)];
    }

    private mergeChallengeMaps(areas: CompanySector[]) {
        const merged = areas.reduce(
            (acc, area) => {
                const map = this.challengeMap[area];
                if (!map) return acc;

                acc.segments.push(...map.segments);
                acc.problems.push(...map.problems);
                acc.technologies.push(...map.technologies);

                return acc;
            },
            {
                segments: [] as string[],
                problems: [] as string[],
                technologies: [] as string[],
            },
        );

        // AQUI entra o unique (uma única vez)
        return {
            segments: this.unique(merged.segments),
            problems: this.unique(merged.problems),
            technologies: this.unique(merged.technologies),
        };
    }


    //*convidar startup para desafio
    async inviteChallenge(startupId: string, challengeId: string, enterpriseId: string) {
        const startup = await this.prisma.startup.findUnique({ where: { id: startupId } })
        if (!startup) throw new NotFoundException("Startup não encontrada!")

        const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!challenge) throw new NotFoundException("Challenge não encontrado!")

            const existing = await this.prisma.match.findFirst({
            where: {
                challengeId, startupId, statusMatch: {
                    in: ['PENDING', 'ACCEPTED']
                }
            }
        });

        if (existing) {
            throw new BadRequestException(
                'Já existe uma solicitação ou vínculo ativo para este desafio.'
            )
        }


        return this.prisma.match.create({
            data: {
                challengeId,
                enterpriseId,
                startupId,
                acceptEnterprise: 'ACCEPTED', // empresa convidou
                acceptStartup: 'PENDING',  // startup ainda não aceitou
                statusMatch: 'PENDING' //status inicial(pendente)
            }
        });
    }

    //* retornar startups com a quantidade de matches aceitos em desafios da empresa do usuário
    async matchByStartup(enterpriseId: string) {
        const challenges = await this.prisma.challenge.findMany({
            where: { enterpriseId },
            select: { id: true },
        });

        const challengeIds = challenges.map((c) => c.id);

        if (challengeIds.length === 0) {
            return []; // empresa ainda não tem desafios
        }

        //Agrupa matches aceitos por startup
        const groupedMatches = await this.prisma.match.groupBy({
            by: ['startupId'],
            where: {
                challengeId: { in: challengeIds },
                statusMatch: 'ACCEPTED',
            },
            _count: {
                startupId: true,
            },
        });

        if (groupedMatches.length === 0) {
            return []; // nenhum match aceito encontrado
        }

        //Busca startups correspondentes
        const startups = await this.prisma.startup.findMany({
            where: {
                id: { in: groupedMatches.map((m) => m.startupId).filter((id): id is string => id !== null) }, //apaga possiveis nulls

            },
            select: {
                id: true,
                name: true,
                liderEmail: true,
            },
        });

        //Busca desafios relacionados a cada startup (opcional, se quiser listar)
        const challengesByStartup = await this.prisma.match.findMany({
            where: {
                challengeId: { in: challengeIds },
                statusMatch: 'ACCEPTED',
            },
            select: {
                id: true,
                startupId: true,
                Challenge: {
                    select: {
                        id: true,
                        name: true,
                        Enterprise: { select: { name: true } },
                    },
                },
            },
        });

        //Combina tudo
        const result = groupedMatches.map((group) => {
            const startup = startups.find((s) => s.id === group.startupId);
            const challenges = challengesByStartup
                .filter((m) => m.startupId === group.startupId)
                .map((m) => ({
                    matchId: m.id,
                    ...m.Challenge,
                }));
            return {
                startup,
                totalMatches: group._count.startupId,
                challenges,
            };
        });

        //Ordena startups com mais matches primeiro
        result.sort((a, b) => b.totalMatches - a.totalMatches);

        const totalGeneralMatches = result.reduce(
            (acc, curr) => acc + curr.totalMatches,
            0,
        );

        return {
            totalGeneralMatches, //soma total de todos os matches
            startups: result, // lista individual com total por startup
        };
    }

    //*startup aceitar participar do desafio
    async acceptStartup(id: string) {
        const match = await this.prisma.match.findUnique({ where: { id } });

        if (!match) throw new NotFoundException('Candidatura não encontrada.');
        if (match.statusMatch === 'ACCEPTED') throw new BadRequestException('Solicitação já foi aceita.');
        return this.prisma.match.update({
            where: { id },
            data: {
                acceptStartup: 'ACCEPTED',
                statusMatch: 'ACCEPTED'
            }
        });
    }

    //*Empresa aceita solicitação para participar de desafio
    async acceptEnterprise(id: string) {
        const match = await this.prisma.match.findUnique({ where: { id } });

        if (!match) throw new NotFoundException('Candidatura não encontrada.');
        if (match.statusMatch === 'ACCEPTED') throw new BadRequestException('Solicitação já foi aceita.');

        return this.prisma.match.update({
            where: { id },
            data: {
                acceptEnterprise: 'ACCEPTED',
                statusMatch: 'ACCEPTED'
            }
        });
    }

    //*rota para a startup se candidar a um desafio
    async candidate(challengeId: string, startupId: string, enterpriseId: string) {
        const startup = await this.prisma.startup.findUnique({ where: { id: startupId } })
        if (!startup) throw new NotFoundException("Startup não encontrada!")

        const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } })
        if (!challenge) throw new NotFoundException("Challenge não encontrado!")

        const existing = await this.prisma.match.findFirst({
            where: {
                challengeId, startupId, statusMatch: {
                    in: ['PENDING', 'ACCEPTED']
                }
            }
        });

        if (existing) {
            throw new BadRequestException(
                'Já existe uma solicitação ou vínculo ativo para este desafio.'
            )
        }


        return this.prisma.match.create({
            data: {
                challengeId,
                enterpriseId,
                startupId,
                acceptEnterprise: 'PENDING', // empresa ainda nao aceitou
                acceptStartup: 'ACCEPTED',  // startup tem interesse
                statusMatch: 'PENDING' //status inicial(pendente)
            }
        });
    }

    //*Retorna todas as solicitações pendentes para participar de desafio na empresa
    async pendingByEnterprise(enterpriseId: string) {

        const pendings = await this.prisma.match.findMany({
            where: {
                enterpriseId,
                statusMatch: 'PENDING',
                acceptStartup: 'ACCEPTED', // startup já se candidatou
                acceptEnterprise: 'PENDING'   // empresa ainda não aceitou
            },
            include: {
                Startup: {
                    select: {
                        id: true,
                        name: true,
                        liderEmail: true
                    }
                },
                Challenge: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
        const count = await this.prisma.match.count({
            where: {
                enterpriseId,
                statusMatch: 'PENDING',
                acceptStartup: 'ACCEPTED', // startup já se candidatou
                acceptEnterprise: 'PENDING'
            },
        });

        return {
            pendings, total: count,
        };
    }

    //*retorna todas os convites que foram enviados e aguardam resposta
    async pendingInviteEnterprise(enterpriseId: string) {

        const pendings = await this.prisma.match.findMany({
            where: {
                enterpriseId,
                statusMatch: 'PENDING',
                acceptStartup: 'PENDING', // startup já se candidatou
                acceptEnterprise: 'ACCEPTED'   // empresa ainda não aceitou
            },
            include: {
                Startup: {
                    select: {
                        id: true,
                        name: true,
                        liderEmail: true
                    }
                },
                Challenge: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
        const count = await this.prisma.match.count({
            where: {
                enterpriseId,
                statusMatch: 'PENDING',
                acceptStartup: 'PENDING', // startup já se candidatou
                acceptEnterprise: 'ACCEPTED'
            },
        });

        return {
            pendings, total: count,
        };
    }


    //*Lista as solicitações pendentes de startups
    async pendingByStartup(startupId: string) {
        const pendings = await this.prisma.match.findMany({
            where: {
                startupId,
                statusMatch: 'PENDING',
                acceptStartup: 'ACCEPTED', // startup já se candidatou
                acceptEnterprise: 'PENDING'   // empresa ainda não aceitou
            },
            include: {
                Enterprise: {
                    select: {
                        id: true,
                        name: true,
                        gestorEmail: true
                    }
                },
                Challenge: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
        const count = await this.prisma.match.count({
            where: {
                startupId,
                statusMatch: 'PENDING',
                acceptStartup: 'ACCEPTED', // startup já se candidatou
                acceptEnterprise: 'PENDING'
            },
        });

        return {
            pendings, total: count,
        };
    }

    async invitePendingStartup(startupId: string) {
        const pendings = await this.prisma.match.findMany({
            where: {
                startupId,
                statusMatch: 'PENDING',
                acceptStartup: 'PENDING', // startup já se candidatou
                acceptEnterprise: 'ACCEPTED'
            },
            include: {
                Enterprise: {
                    select: {
                        id: true,
                        name: true,
                        gestorEmail: true
                    }
                },
                Challenge: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
        const count = await this.prisma.match.count({
            where: {
                startupId,
                statusMatch: 'PENDING',
                acceptStartup: 'PENDING',
                acceptEnterprise: 'ACCEPTED'
            },
        });

        return {
            pendings, total: count,
        };
    }

    //*Retornar empresa com a quantidade de matches aceitos em desafios da startup do usuário
    async matchByChallenge(startupId: string) {
        // Agrupa matches aceitos por empresa
        const groupedMatches = await this.prisma.match.groupBy({
            by: ['enterpriseId'],
            where: {
                startupId,
                statusMatch: 'ACCEPTED',
            },
            _count: {
                enterpriseId: true,
            },
        });

        // Busca as empresas correspondentes
        const enterpriseIds = groupedMatches
            .map((m) => m.enterpriseId)
            .filter((id): id is string => id !== null);

        const enterprises = await this.prisma.enterprise.findMany({
            where: {
                id: { in: enterpriseIds },
            },
            select: {
                id: true,
                name: true,
                gestorEmail: true,
            },
        });

        // Busca desafios relacionados a cada empresa
        const challengesByEnterprise = await this.prisma.match.findMany({
            where: {
                startupId,
                statusMatch: 'ACCEPTED',
            },
            select: {
                enterpriseId: true,
                id: true,
                Challenge: {
                    select: {
                        id: true,
                        name: true,
                        // endDate: true,
                    },
                },
            },
        });

        //Combina tudo
        const result = groupedMatches.map((group) => {
            const enterprise = enterprises.find((e) => e.id === group.enterpriseId);
            const challenges = challengesByEnterprise
                .filter((m) => m.enterpriseId === group.enterpriseId)
                .map((m) => ({
                    matchId: m.id,
                    ...m.Challenge,
                }));

            return {
                enterprise,
                totalMatches: group._count.enterpriseId,
                challenges,
            };
        });

        //Ordenar empresas com mais matches primeiro
        result.sort((a, b) => b.totalMatches - a.totalMatches);

        return result;
    }

    //*Cancelar convite feito por empresa
    async denyByStartup(id: string) {
        const match = await this.prisma.match.findUnique({ where: { id } });
        if (!match) throw new NotFoundException('Match não encontrado.');

        return this.prisma.match.update({
            where: { id },
            data: { statusMatch: 'CANCELED', acceptStartup: 'DENIED' }
        })
    }

    //*cancelar convite feito por startup
    async denyByEnterprise(id: string) {
        const match = await this.prisma.match.findUnique({ where: { id } });
        if (!match) throw new NotFoundException('Match não encontrado.');

        return this.prisma.match.update({
            where: { id },
            data: { statusMatch: 'CANCELED', acceptEnterprise: 'DENIED' }
        })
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

    //*Função para sugerir startups
    // Este método recebe o ID do desafio e retorna uma lista de startups
    // mais aderentes, ordenadas pelo score de compatibilidade.
    // O score é calculado automaticamente usando o `challengeMap`.
    async suggestStartups(challengeId: string, enterpriseId: string) {
        //Buscar desafio pelo ID
        const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } });
        if (!challenge) throw new NotFoundException('Desafio não encontrado');
        const relation = await this.prisma.challenge.findFirst({ where: { id: challengeId, enterpriseId } })
        if (!relation) throw new ForbiddenException('Usuário não faz parte da empresa criadora do desafio!')
        //Buscar startups aprovadas
        // Selecionamos apenas os campos que precisamos para exibir e calcular score
        const startups = await this.prisma.startup.findMany({
            where: { status: 'ACCEPTED' }, // só startups em revisão/ativas
            select: {
                id: true,
                name: true,
                profileImage: true,
                email: true,
                technologies_used: true,
                industry_segment: true,
                problems_solved: true,
                liderEmail: true
            },
        });



        //Calcular score de aderência para cada startup
        const scored = startups.map(startup => {
            let score = 0;

            // Combina regras de TODAS as áreas envolvidas
            const map = this.mergeChallengeMaps(challenge.involvedAreas);

            // Segmento: +3 pontos
            const scoreSegment = map.segments.includes(startup.industry_segment) ? 3 : 0;
            score += scoreSegment;

            // Problemas resolvidos: +2 por match
            const matchingProblems = startup.problems_solved.filter(p =>
                map.problems.includes(p),
            );
            const scoreProblems = matchingProblems.length * 2;
            score += scoreProblems;

            // Tecnologias: +1 por match
            const matchingTech = startup.technologies_used.filter(t =>
                map.technologies.includes(t),
            );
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
}
