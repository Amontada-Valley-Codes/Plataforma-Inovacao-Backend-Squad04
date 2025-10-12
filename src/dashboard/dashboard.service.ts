import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService) { }

    async getManagerMetrics(enterpriseId: string) {

        const [totalSubmissions, totalPocs,
            // totalStartups     // Contagem total de Startups conectadas
        ] = await this.prisma.$transaction([

            //Nº de Ideias Submetidas
            this.prisma.challenge.count({ where: { enterpriseId } }),

            //Nº de POCs Realizadas
            this.prisma.challenge.count({
                where: {
                    enterpriseId,
                    status: {
                        in: ["APPROVE"],
                    },
                },
            })

            // Nº de Startups Conectadas
            // this.prisma.users.count({
            //     where: {
            //         typeUser: "STARTUP_ROLE"
            //     }
            // }),
        ]);

        return {
            totalSubmissions,
            // totalStartups,
            totalPocs
        };
    }
}
