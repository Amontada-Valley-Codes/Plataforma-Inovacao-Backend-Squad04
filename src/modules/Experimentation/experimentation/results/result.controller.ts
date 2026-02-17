import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ResultService } from "./result.service";
import { createResultto, UpdateResult } from "../dto/result.dto";
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam } from "@nestjs/swagger";
import { JwtAuthGuard } from "src/Common/auth/guards/jwt.guard";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { Roles } from "src/Common/decorators/roles.decorator";

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('experimentation')
export class ResultController {
    constructor(private readonly service: ResultService) { }

    @Post('poc/result/:pocId')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
    @ApiBody({ type: createResultto })
    @ApiOperation({
        summary: 'Criar relatório de resultados da PoC',
        description:
            'Cria o relatório final de resultados de uma PoC. É permitido apenas um relatório por PoC.',
    })
    @ApiParam({ name: 'pocId', description: 'ID da PoC', example: 'a1b2c3d4-e5f6-7890-abcd-123456789000' })
    @ApiCreatedResponse({
        description: 'Relatório de resultados criado com sucesso', schema: {
            example: {
                "id": "8fa3a89c-04fa-43a4-b4ac-7499b37c22cd",
                "executiveSummary": "A PoC demonstrou viabilidade técnica e impacto positivo nos indicadores definidos.",
                "learnings": [
                    "Integração com sistemas legados demandou mais esforço que o previsto.",
                    "A curva de aprendizado da ferramenta foi maior que o esperado."
                ],
                "recommendation": "ADJUST",
                "recommendationTxt": "Recomenda-se escalar a solução devido aos ganhos comprovados e baixo risco.",
                "pocId": "4e582cb8-0278-40ce-a47a-5806cc380d2f",
                "kpis": [
                    {
                        "kpiId": "abcc8819-25d4-41df-8959-61d7f33c6f12",
                        "value": 18.5,
                        "description": "Aumento após melhorias no fluxo de cadastro"
                    }
                ],
                "createdAt": "2026-02-04T16:22:05.455Z",
                "updatedAt": "2026-02-04T16:22:05.455Z"
            }
        },
    })
    @ApiBadRequestResponse({ description: 'Já existe um relatório para esta PoC ou algum KPI informado não existe' })
    async create(@Param('pocId') pocId: string, @Body() data: createResultto) {
        return this.service.create(pocId, data)
    }

    @Get('poc/result/:pocId')
    @ApiOperation({ summary: 'Buscar relatório de resultados da PoC', description: 'Retorna o relatório de resultados associado a uma PoC' })
    @ApiParam({ name: 'pocId', description: 'ID da PoC', example: 'a1b2c3d4-e5f6-7890-abcd-123456789000' })
    @ApiOkResponse({ description: 'Relatório encontrado com sucesso' })
    @ApiNotFoundResponse({ description: 'Relatório da PoC não encontrado' })
    async findOne(@Param('pocId') pocId: string) {
        return this.service.findByPoc(pocId);
    }

    @Patch('poc/result/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
    @ApiOperation({
        summary: 'Atualizar relatório de resultados da PoC',
        description:
            'Atualiza parcialmente o relatório de resultados da PoC. Apenas os campos enviados serão alterados.',
    })
    @ApiParam({ name: 'id', description: 'ID do relatório de resultados', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiOkResponse({ description: 'Relatório atualizado com sucesso' })
    @ApiNotFoundResponse({ description: 'Relatório da PoC não encontrado' })
    async update(@Param('id') id: string, @Body() data: UpdateResult) {
        return this.service.update(id, data);
    }

    @Delete('poc/result/:id')
    @Roles('TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE', 'MANAGER')
    @ApiOperation({
        summary: 'Deletar relatório de resultados da PoC',
        description:
            'Remove definitivamente o relatório de resultados associado a uma PoC',
    })
    @ApiParam({ name: 'id', description: 'ID do relatório de resultados', example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
    @ApiOkResponse({ description: 'Relatório removido com sucesso' })
    @ApiNotFoundResponse({ description: 'Relatório da PoC não encontrado' })
    async remove(@Param('id') id: string) {
        return this.service.remove(id);
    }
}