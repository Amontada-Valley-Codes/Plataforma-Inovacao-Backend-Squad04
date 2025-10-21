import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateTriagemDto } from './dto/update-triagem.dto';
import { CreateTriagemDto } from './dto/create_triagem.dto';

@Injectable()
export class DetailedScreeningService {
    constructor(private readonly prisma: PrismaService) { }

    // Calcular pontuação
    private calcularPontuacao(triagem: any) {


        const {
            viabilidade_tecnica,
            Impacto_financeiro,
            Aderencia_estrategica,
            Risco
        } = triagem;

        const normalizar = (valor: number) => valor / 5;

        const pontuacaoNormalizada =
            (normalizar(viabilidade_tecnica) * 0.3) +
            (normalizar(Impacto_financeiro) * 0.4) +
            (normalizar(Aderencia_estrategica) * 0.2) -
            (normalizar(Risco) * 0.1);

        const porcentagem = pontuacaoNormalizada * 100;

        // Limita entre 0 e 100
        const valorFinal = Math.max(0, Math.min(porcentagem, 100));

        // Retorna como string com duas casas decimais e símbolo de %
        return `${valorFinal.toFixed(2)}%`;
    }

    // Criar triagem
    async create(data: CreateTriagemDto, userId: string, challengeId: string) {
        const prazo = new Date(data.prazo + 'T23:59:59z');

        // Cria a triagem
        const triagem = await this.prisma.triagemDetalhada.create({
            data: {
                ...data,
                prazo,
                userId,
                challengeId,
            },
        });

        // Busca todas as triagens do mesmo desafio
        const triagens = await this.prisma.triagemDetalhada.findMany({
            where: { challengeId },
        });

        // Calcula a média dos critérios
        const media = {
            viabilidade_tecnica: triagens.reduce((a, t) => a + t.viabilidade_tecnica, 0) / triagens.length,
            Impacto_financeiro: triagens.reduce((a, t) => a + t.Impacto_financeiro, 0) / triagens.length,
            Aderencia_estrategica: triagens.reduce((a, t) => a + t.Aderencia_estrategica, 0) / triagens.length,
            Risco: triagens.reduce((a, t) => a + t.Risco, 0) / triagens.length,
        };

        const pontuacaoMedia = this.calcularPontuacao(media);

        return {
            data: triagem,
            pontuacaoMedia
        };
    }


    // Listar todas
    async findAll() {
        const triagens = await this.prisma.triagemDetalhada.findMany();
        return triagens.map(t => ({ ...t, pontuacao: this.calcularPontuacao(t) }));
    }

    // Buscar por ID
    async findOne(id: string) {
        const triagem = await this.prisma.triagemDetalhada.findUnique({ where: { id } });
        if (!triagem) throw new NotFoundException('Triagem não encontrada');
        return { ...triagem, pontuacao: this.calcularPontuacao(triagem) };
    }

    // Atualizar
    async update(id: string, data: UpdateTriagemDto) {
        const triagem = await this.prisma.triagemDetalhada.update({
            where: { id },
            data,
        });
        return { ...triagem, pontuacao: this.calcularPontuacao(triagem) };
    }

    // Deletar
    async remove(id: string) {
        await this.prisma.triagemDetalhada.delete({ where: { id } });
        return { message: 'Triagem deletada com sucesso' };
    }
}


