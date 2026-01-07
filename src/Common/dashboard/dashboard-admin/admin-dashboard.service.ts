import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { transformBigInt } from './transformBigInt';

@Injectable()
export class AdminDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminDashboard() {
    // 🔹 Buscar todos os dados necessários em paralelo
    const [
      totalEmpresas,
      totalDesafios,
      totalIdeias,
      empresasAtivas,
      desafios,
      ideias,
      rankingEmpresasRaw,
    ] = await Promise.all([
      // Total de empresas cadastradas
      this.prisma.enterprise.count(),

      // Total de desafios criados
      this.prisma.challenge.count(),

      // Total de ideias submetidas
      this.prisma.ideia.count(),

      // Empresas ativas → filtrar por status "APPROVED" ou equivalente
      this.prisma.enterprise.count({ where: { status: 'ACCEPTED' } }),

      // Todos os desafios com empresa associada (para gráficos)
      this.prisma.challenge.findMany({
        select: {
          id: true,
          createdAt: true,
          Enterprise: { select: { sector: true } },
        },
      }),

      // Todas as ideias para cálculo de participação mensal
      this.prisma.ideia.findMany({
        select: { createdAt: true },
      }),

      // Ranking de empresas mais ativas (quantidade de desafios)
      this.prisma.challenge.groupBy({
        by: ['enterpriseId'],
        _count: { enterpriseId: true },
        orderBy: { _count: { enterpriseId: 'desc' } },
        take: 5,
      }),
    ]);

    // 📊 Desempenho de desafios por mês
    const desempenhoMensal = desafios.reduce((acc, desafio) => {
      const mes = desafio.createdAt.getMonth() + 1;
      const ano = desafio.createdAt.getFullYear();
      const key = `${mes}/${ano}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 🏭 Distribuição de desafios por setor
    const distribuicaoPorSetor = desafios.reduce((acc, desafio) => {
      const setor = desafio.Enterprise?.sector || 'OTHER';
      acc[setor] = (acc[setor] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 👥 Evolução da participação mensal (ideias)
    const participacaoMensalMap = ideias.reduce((acc, ideia) => {
      const mes = ideia.createdAt.getMonth() + 1;
      const ano = ideia.createdAt.getFullYear();
      const key = `${mes}/${ano}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const participacaoMensal = Object.entries(participacaoMensalMap).map(
      ([key, total]) => {
        const [mes, ano] = key.split('/');
        return { mes: Number(mes), ano: Number(ano), total };
      },
    );

    // 🏆 Ranking das empresas mais ativas
    const rankingEmpresas = await Promise.all(
      rankingEmpresasRaw.map(async (item) => {
        const empresa = await this.prisma.enterprise.findUnique({
          where: { id: item.enterpriseId },
          select: { name: true },
        });
        return {
          name: empresa?.name || 'Desconhecida',
          totalDesafios: Number(item._count.enterpriseId),
        };
      }),
    );

    // ✅ Retorno final
    const result = {
      totalEmpresas,
      totalDesafios,
      totalIdeias,
      empresasAtivas,
      desempenhoMensal,
      distribuicaoPorSetor,
      participacaoMensal,
      rankingEmpresas,
    };

    return transformBigInt(result); // Corrige BigInt para JSON
  }
}
