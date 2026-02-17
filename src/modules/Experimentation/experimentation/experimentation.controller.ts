import { Controller, Get, Param, Post, UseGuards, } from '@nestjs/common';
import { ExperimentationService } from './experimentation.service';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';

@Controller('experimentation')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ExperimentationController {
    constructor(private readonly service: ExperimentationService) { }

    @Post('/:challengeId')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
    @ApiOperation({ summary: 'Cria uma nova Experimentação para um Desafio.', description: 'Associa os detalhes de Experimentação (Objetivo, Escopo, Prioridade) a um Challenge ID existente.', })
    @ApiParam({ name: 'challengeId', description: 'O ID do Desafio (challengeId) ao qual a Experimentação será vinculada.', type: String })
    @ApiResponse({
        status: 201, description: 'Experimentação criada com sucesso.', schema: {
            example: {
                "id": "303f43ad-805d-44c2-9891-99483717fe2e",
                "challengeId": "26c053cb-476b-4620-9142-6c769e384e1b"
            }
        },
    })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async create(@Param('challengeId') challengeId: string) {
        return this.service.create(challengeId)
    }

    @Get('/:challengeId')
    @ApiOperation({ summary: 'Busca a Experimentação pelo Challenge ID.', description: 'Retorna os detalhes da Experimentação e seus vinculos, utilizando o ID do Desafio.', })
    @ApiParam({ name: 'challengeId', description: 'O ID do Desafio (challengeId) para buscar a Experimentação.', type: String, })
    @ApiResponse({
        status: 200, description: 'Experimentação encontrada e retornada.', schema: {
            example: {
                "id": "d1800da8-1e43-43f3-8b9d-f63d280bc58c",
                "challengeId": "26c053cb-476b-4620-9142-6c769e384e1b",
                "poc": {
                    "id": "d95e424f-747b-4210-a2c1-fd75bfb05551",
                    "objective": "Validar a viabilidade da solução em ambiente controlado",
                    "scope": "A PoC irá testar a solução com um grupo restrito de usuários...",
                    "createdAt": "2026-01-28T01:36:11.547Z",
                    "updatedAt": "2026-01-28T01:36:11.547Z",
                    "experimentationId": "d1800da8-1e43-43f3-8b9d-f63d280bc58c",
                    "pocHypotheses": [
                        {
                            "id": "6d67cf0e-1850-47a7-9384-3844bc98d0ff",
                            "description": "Usuários irão aderir à solução com facilidade",
                            "status": "PENDING",
                            "pocId": "d95e424f-747b-4210-a2c1-fd75bfb05551"
                        }
                    ],
                    "poCIndicators": [
                        {
                            "id": "e9775566-7ed0-43e1-b3f6-73cc83445ac6",
                            "name": "Taxa de adesão",
                            "target": "80%",
                            "pocId": "d95e424f-747b-4210-a2c1-fd75bfb05551",
                            "kpiId": null,
                            "createdAt": "2026-01-28T01:40:05.022Z"
                        }
                    ]
                }
            }
        },
    })
    @ApiResponse({ status: 404, description: 'Experimentação não encontrada.' })
    async getAll(@Param('challengeId') challengeId: string) {
        return this.service.findByChallenge(challengeId)
    }

}
