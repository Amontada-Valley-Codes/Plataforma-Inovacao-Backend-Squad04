import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateTriagemDto } from './dto/update-triagem.dto';
import { CreateTriagemDto } from './dto/create_triagem.dto';
import { CreateTriagemVotoDto } from './dto/create-triagem-voto.dto';

@Injectable()
export class DetailedScreeningService {
    constructor(private readonly prisma: PrismaService) { }

    //*cria um voto a triagem detalhada
    async vote(triagemId: string, userId: string, data: CreateTriagemVotoDto) {
        //Verifica se usuário já votou
        const existing = await this.prisma.triagemVoto.findFirst({
            where: { triagemId, userId },
        });
        if (existing) throw new BadRequestException('Usuário já votou nesta triagem.');

        //Cria novo voto
        const voto = await this.prisma.triagemVoto.create({
            data: { ...data, triagemId, userId },
        });

        //Busca challengeId da triagem associada
        const triagem = await this.prisma.triagemDetalhada.findUnique({
            where: { id: triagemId },
        });

        if (!triagem) throw new NotFoundException('não foi possivel encontrar desafio/triagem')

        //Calcula média geral atualizada
        const porcentagemMedia = await this.calcularMediaGeral(triagem.challengeId);

        return {
            message: 'Voto registrado com sucesso.',
            data: voto,
            porcentagemMedia,
        };
    }

    //*calcular a porcentagem
    private calcularPontuacao(triagem: any) {
        const {
            viabilidade_tecnica,
            impacto_financeiro,
            aderencia_estrategica,
            risco,
        } = triagem;

        const normalizar = (valor: number) => valor / 5;

        const pontuacaoNormalizada =
            normalizar(viabilidade_tecnica) * 0.3 +
            normalizar(impacto_financeiro) * 0.4 +
            normalizar(aderencia_estrategica) * 0.2 -
            normalizar(risco) * 0.1;

        const porcentagem = pontuacaoNormalizada * 100;
        const valorFinal = Math.max(0, Math.min(porcentagem, 100));

        return `${valorFinal.toFixed(2)}%`;
    }

    //*Calcula a média geral de todos os votos de um challenge
    async calcularMediaGeral(challengeId: string) {
        const triagens = await this.prisma.triagemVoto.findMany({
            where: { triagem: { challengeId } },
        });

        if (!triagens.length) return '0%';

        const media = {
            viabilidade_tecnica:
                triagens.reduce((a, t) => a + t.viabilidade_tecnica, 0) / triagens.length,
            impacto_financeiro:
                triagens.reduce((a, t) => a + t.impacto_financeiro, 0) / triagens.length,
            aderencia_estrategica:
                triagens.reduce((a, t) => a + t.aderencia_estrategica, 0) / triagens.length,
            risco: triagens.reduce((a, t) => a + t.risco, 0) / triagens.length,
        };

        return this.calcularPontuacao(media);
    }

    //*Criar triagem detalhada (uma por desafio)
    async create(data: CreateTriagemDto, userId: string, challengeId: string) {
        const prazo = new Date(data.prazo + 'T23:59:59Z');

        const existing = await this.prisma.triagemDetalhada.findUnique({
            where: { challengeId },
        });
        if (existing)
            throw new BadRequestException('Triagem já existente para este desafio.');

        const triagem = await this.prisma.triagemDetalhada.create({
            data: { ...data, userId, challengeId, prazo },
        });

        // Retorna porcentagem inicial (se ainda não houver votos, retorna 0%)
        const porcentagemMedia = await this.calcularMediaGeral(challengeId);

        return { data: triagem, porcentagemMedia };
    }

    //*Buscar triagem por desafio (GET)
    async findByChallenge(challengeId: string, userId: string) {
        const triagem = await this.prisma.triagemDetalhada.findUnique({
            where: { challengeId },
            include: {
                TriagemVoto: {
                    include: {
                        user: {
                            select: { id: true, name: true,image:true},
                        },
                    },
                },
            },
        });

        if (!triagem) {
            throw new NotFoundException('Triagem não encontrada.');
        }

        const porcentagemMedia = await this.calcularMediaGeral(challengeId);

        //Separar o voto do usuário
        const myVote = triagem.TriagemVoto.find(
            (v) => v.userId === userId,
        ) || null;

        return {
            ...triagem,
            porcentagemMedia,
            myVote,

        };
    }


    //*Atualizar triagem (somente o criador)
    async update(id: string, data: UpdateTriagemDto, userId: string) {
        const prazo = new Date(data.prazo + 'T23:59:59Z');

        const triagem = await this.prisma.triagemDetalhada.findUnique({ where: { id } });
        if (!triagem) throw new NotFoundException('Triagem não encontrada.');
        if (triagem.userId !== userId)
            throw new ForbiddenException('Você não pode alterar esta triagem.');

        return this.prisma.triagemDetalhada.update({
            where: { id },
            data: {
                ...data,
                prazo,
            },
        });
    }


    //* Deletar triagem (somente o criador)
    async remove(id: string, userId: string) {
        const triagem = await this.prisma.triagemDetalhada.findUnique({ where: { id } });
        if (!triagem) throw new NotFoundException('Triagem não encontrada.');
        if (triagem.userId !== userId) throw new ForbiddenException('Você não pode excluir esta triagem.');

        return this.prisma.triagemDetalhada.delete({ where: { id } });
    }
}


