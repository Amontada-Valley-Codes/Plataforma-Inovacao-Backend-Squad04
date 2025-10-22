import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ExperimentationService } from './experimentation.service';
import { CreateExperimentationDto } from './dto/create_experimentation.dto';
import { UpdateExperimentationDto } from './dto/update_experimentation.dto';
import { CreateKpisDto } from './dto/create_kpis.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@Controller('experimentation')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ExperimentationController {
    constructor(private readonly service: ExperimentationService) { }

    @Post('/:id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Cria uma nova Experimentação para um Desafio.', description: 'Associa os detalhes de Experimentação (Objetivo, Escopo, Prioridade) a um Challenge ID existente.', })
    @ApiParam({ name: 'id', description: 'O ID do Desafio (Challenge ID) ao qual a Experimentação será vinculada.', type: String })
    @ApiBody({ type: CreateExperimentationDto })
    @ApiResponse({ status: 201, description: 'Experimentação criada com sucesso.', })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async create(@Param('id') id: string, @Body() dto: CreateExperimentationDto, @CurrentUser() user: { userId: string }) {
        return this.service.create(id, dto, user.userId)
    }

    @Get(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Busca a Experimentação pelo Challenge ID.', description: 'Retorna os detalhes da Experimentação e seus KPIs vinculados, utilizando o ID do Desafio.', })
    @ApiParam({ name: 'id', description: 'O ID do Desafio (Challenge ID) para buscar a Experimentação.', type: String, })
    @ApiResponse({ status: 200, description: 'Experimentação encontrada e retornada.' })
    @ApiResponse({ status: 404, description: 'Experimentação não encontrada.' })
    async getAll(@Param('id') id: string, @CurrentUser() user: { userId: string }) {
        return this.service.findByChallenge(id, user.userId)
    }

    @Put(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Atualiza a Experimentação.', description: 'Atualiza os campos principais (Objetivo, Escopo, etc.) da Experimentação vinculada ao Challenge ID.', })
    @ApiParam({ name: 'id', description: 'O ID da Experimentação a ser atualizada.', type: String, })
    @ApiBody({ type: UpdateExperimentationDto })
    @ApiResponse({ status: 200, description: 'Experimentação atualizada com sucesso.', })
    @ApiResponse({ status: 404, description: 'Experimentação não encontrada.' })
    async update(@Param('id') id: string, @Body() dto: UpdateExperimentationDto, @CurrentUser() user: { userId: string }) {
        return this.service.update(id, dto, user.userId)
    }

    @Post('/:id/KPIs')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Adiciona um novo KPI a uma Experimentação existente.', description: 'Cria um novo KPI e o vincula à Experimentação.', })
    @ApiParam({ name: 'id', description: 'O ID da Experimentação que receberá o novo KPI.', type: String, })
    @ApiBody({ type: CreateKpisDto })
    @ApiResponse({ status: 201, description: 'KPI criado e vinculado à Experimentação com sucesso.', })
    @ApiResponse({ status: 404, description: 'Experimentação não encontrada.' })
    async createKPIs(@Param('id') id: string, @Body() dto: CreateKpisDto, @CurrentUser() user: { userId: string }) {
        return this.service.createKpis(id, dto, user.userId)
    }
}
