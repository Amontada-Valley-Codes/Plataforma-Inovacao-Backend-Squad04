import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService) { }

    async getManagerMetrics(enterpriseId: string) {

        const [totalDesafios, totalPocs, totalIdeas, totalUsers
            // totalStartups     // Contagem total de Startups conectadas
        ] = await this.prisma.$transaction([

            //Nº de desafios lançados
            this.prisma.challenge.count({ where: { enterpriseId } }),

            //Nº de POCs Realizadas
            this.prisma.challenge.count({
                where: {
                    enterpriseId,
                    status: {
                        in: ["APPROVE"],
                    },
                },
            }),

            this.prisma.ideia.count({
                where: {
                    challenge: {
                        enterpriseId, // filtra ideias cujos desafios pertencem à empresa
                    },
                },
            }),

            this.prisma.users.count({
                where: {
                    enterpriseId
                }
            })
            // Nº de Startups Conectadas
            // this.prisma.users.count({
            //     where: {
            //         typeUser: "STARTUP_ROLE"
            //     }
            // }),
        ]);

        return {
            totalDesafios,
            // totalStartups,
            totalPocs,
            totalIdeas,
            totalUsers
        };
    }


    
}
