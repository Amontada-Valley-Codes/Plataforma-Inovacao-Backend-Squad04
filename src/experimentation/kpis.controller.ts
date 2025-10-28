import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "src/auth/guards/jwt.guard";
import { RolesGuard } from "src/auth/guards/roles.guard";
import { ExperimentationService } from "./experimentation.service";
import { Roles } from "src/decorators/roles.decorator";
import { CreateKpisDto } from "./dto/create_kpis.dto";
import { CurrentUser } from "src/decorators/current-user.decorator";
import { UpdateKpisDto } from "./dto/update_kpis.dto";

@Controller('kp')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class KpisController {
    constructor(private readonly service: ExperimentationService) { }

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

    @Get(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiParam({ name: 'id', description: 'O ID do KPI para retornar.', type: String })
    @ApiOperation({ summary: 'Buscar KPI pelo seu ID', description: 'Busca um KPI pelo ID.' })
    findOne(@Param('id') id: string) {
        return this.service.findOneKpis(id);
    }

    @Patch(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiParam({ name: 'id', description: 'O ID do KPI a ser atualizado.', type: String })
    @ApiOperation({ summary: 'Atualizar KPI pelo seu ID', description: 'Atualiza as informações de um KPI.' })
    update(@Param('id') id: string, @Body() dto: UpdateKpisDto) {
        return this.service.updateKpis(id, dto);
    }

    @Delete(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiParam({ name: 'id', description: 'O ID do KPI a ser deletado.', type: String })
    @ApiOperation({ summary: 'Excluir KPI pelo seu ID', description: 'Remove um KPI do banco de dados.' })
    remove(@Param('id') id: string) {
        return this.service.removeKpis(id);
    }
}