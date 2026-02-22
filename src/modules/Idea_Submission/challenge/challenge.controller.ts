import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { ChallengeArea, ChallengeStatus, CompanySector, typeUser } from '@prisma/client';
import { UpdateStatusDto } from './dto/update_status.dto';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { UpdateChallengeStrategicObjectiveDto } from './dto/update_strategicObjective';
import { paginatedChallengesDto } from './dto/paginated-challenges.dto';
import { UpdateEndDateDto } from './dto/update-end-date.dto';

@Controller('challenge')
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService) { }

    //*Cria um novo desafio(APENAS USUARIO COMUM)
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('COLLABORATOR', 'MANAGER', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE')
    @ApiBody({ type: createChallengeDto })
    @ApiOperation({ summary: 'Criar novo desafio', description: 'Cria um desafio vinculado à empresa do usuário logado.' })
    @ApiResponse({ status: 201, description: 'Desafio criado com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autorizado.' })
    @ApiResponse({ status: 403, description: 'acesso negado' })
    async createChallenge(@Body() data: createChallengeDto, @CurrentUser('enterpriseId') enterpriseId: string,
        @CurrentUser('userId') userId: string) {
        return this.challengeService.createChallenge(data, enterpriseId, userId)
    }

    //*Lista apenas os desafios públicos(ROTA PUBLICA)
    @ApiOperation({ summary: 'Listar desafios públicos', description: 'Retorna todos os desafios que estão com visibilidade pública.' })
    @ApiResponse({ status: 200, description: 'Lista de desafios públicos retornada com sucesso.' })
    @Get('public')
    async chePublic() {
        return this.challengeService.challengePublic()
    }

    //*Retornar detalhes de desafios publicos pelo ID
    @Get(':id/public')
    @ApiOperation({ summary: 'Retorna desafio por ID', description: 'Retorna um desafio específico pelo seu ID **desafios publicos**.' })
    @ApiResponse({ status: 200, description: 'Desafio retornado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    @ApiOperation({ summary: 'Retornar um desafio pelo ID' })
    async publicById(@Param('id') id: string) {
        return this.challengeService.publicById(id)
    }

    // Rota específica para a tabela com filtros
    @Get('paginated')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Listagem paginada para a tabela de desafios' })
    @ApiResponse({ status: 200, description: 'Dados formatados para a tabela.' })
    async findPaginated(@Query() query: paginatedChallengesDto, @CurrentUser('enterpriseId') enterpriseId: string, @CurrentUser('type_user') typeUser: typeUser) {
        return this.challengeService.findPaginated(query, enterpriseId, typeUser);
    }


    //*Lista os desafios da empresa do usuario logado / admin ver todos os desafios
    @ApiOperation({ summary: 'Listar desafios da empresa', description: 'Retorna todos os desafios da empresa do usuário logado.' })
    @ApiResponse({ status: 200, description: 'Lista de desafios da empresa retornada com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autorizado.' })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('COLLABORATOR', 'MANAGER', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE', 'ADMINISTRATOR', 'OBSERVER')
    @Get()
    async getChallenge(@CurrentUser('enterpriseId') enterpriseId: string, @CurrentUser('type_user') typeUser: typeUser) {
        return this.challengeService.findAll(enterpriseId, typeUser)
    }

    //*Histórico de desafios (status aprovado ou reprovado)
    @Get('/historical')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'ADMINISTRATOR', 'COLLABORATOR', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE')
    @ApiOperation({
        summary: 'Lista Histórico de desafios da Empresa(Gestor tem acesso apenas ao histórico de sua empresa e administrador ao histórico de todas as empresa)',
        description: 'Retorna todos os desafios da empresa do usuário autenticado que possuem status de conclusão ( APPROVE ou DISAPPROVE)',
    })
    async historical(@CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
        return this.challengeService.historical(users.enterpriseId, users.type_user)
    }

    //*Retorna um desafio pelo id / admin pode acessar de qualquer desafio
    @Get(':id')
    @ApiOperation({ summary: 'Retorna desafio por ID', description: 'Retorna um desafio específico pelo seu ID dentro da empresa do usuário logado.' })
    @ApiResponse({ status: 200, description: 'Desafio retornado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'ADMINISTRATOR', 'INNOVATION_TEAM')
    @ApiOperation({ summary: 'Retornar um desafio pelo ID' })
    async findUnique(@Param('id') id: string, @CurrentUser('enterpriseId') enterpriseId: string, @CurrentUser('type_user') typeUser: typeUser) {
        return this.challengeService.findChallenge(id, enterpriseId, typeUser)
    }

    //*atualizar um desafio, apenas o criador do desafio pode atualiza-lo
    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar desafio', description: 'Atualiza os dados de um desafio específico pelo ID.' })
    @ApiResponse({ status: 200, description: 'Desafio atualizado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    @ApiResponse({ status: 403, description: 'Usuario não é o criador do desafio.' })
    @Roles('COLLABORATOR', 'MANAGER', 'INNOVATION_TEAM')
    @ApiOperation({ summary: 'Atualizar um desafio' })
    async UpdateChallenge(@Param('id') id: string, @Body() data: UpdateChallengeDto, @CurrentUser('enterpriseId') enterpriseId: string, @CurrentUser('userId') userId: string) {
        return this.challengeService.updateChallege(id, data, enterpriseId, userId)
    }

    //*Filtrar por status
    @Get('search/:status')
    @ApiQuery({
        name: 'status',
        enum: ChallengeStatus, // dropdown
        required: true,
        description:
            'Selecione um status para filtrar os desafios.',
        example: 'GENERATION',
    })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'ADMINISTRATOR', 'INNOVATION_TEAM')
    @ApiOperation({ summary: 'Filtrar desafios por status', description: 'Lista os desafios filtrando pelo status informado.' })
    @ApiResponse({ status: 200, description: 'Desafios filtrados retornados com sucesso.' })
    async statusChallenge(@Query('status') status: ChallengeStatus, @CurrentUser('enterpriseId') enterpriseId: string,
        @CurrentUser('type_user') typeUser: typeUser) {
        return this.challengeService.returnChallengeStatus(status, enterpriseId, typeUser)
    }

    //*Atualizar status do desafio
    @Patch('/:id/status')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE', 'INNOVATION_TEAM')
    @ApiOperation({ summary: 'Alterar status do desafio', description: 'Atualiza apenas o status de um desafio específico.(GENERATION, PRE_SCREENING, MATERIALIZATION, DETAILED_SCREENING, EXPERIMENTATION ,SCALE, APPROVE, DISAPPROVE,FUTURE_BACKLOG' })
    @ApiResponse({ status: 200, description: 'Status do desafio atualizado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async putChallenge(@Param('id') id: string, @Body() status: UpdateStatusDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.putStatus(id, status, enterpriseId)
    }

    @Put(':id/advance-stage')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE', 'INNOVATION_TEAM')
    @ApiOperation({
        summary: 'Avançar etapa do desafio',
        description:
            'Avança o status do desafio respeitando as regras do funil e validando permissões do usuário.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do desafio',
        example: 'a3f1c8c9-2e12-4a7b-98df-91d9fa6f99bb',
    })
    @ApiResponse({
        status: 200,
        description: 'Etapa do desafio atualizada com sucesso',
    })
    @ApiResponse({
        status: 400,
        description: 'Transição inválida de etapa',
    })
    @ApiResponse({
        status: 403,
        description: 'Usuário sem permissão para avançar a etapa',
    })
    @ApiResponse({
        status: 404,
        description: 'Desafio não encontrado',
    })
    async advanceChallengeStage(
        @Param('id') id: string,
        @Body() updateStatusDto: UpdateStatusDto,
        @CurrentUser('enterpriseId') enterpriseId: string,
        @CurrentUser() users: string,
    ) {
        return this.challengeService.advanceChallengeStage(
            id,
            updateStatusDto,
            enterpriseId,
            users,
        );
    }


    @Patch(':id/return-step')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE', 'INNOVATION_TEAM')
    @ApiOperation({
        summary: 'Retornar desafio para etapa anterior',
        description:
            'Permite retroceder o desafio para uma etapa anterior do funil, alterando apenas o status.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do desafio',
        example: '550e8400-e29b-41d4-a716-446655440000',
    })
    @ApiBody({ type: UpdateStatusDto })
    @ApiResponse({
        status: 200,
        description: 'Status do desafio atualizado com sucesso.',
    })
    @ApiResponse({
        status: 404,
        description: 'Sua empresa não tem um desafio com este ID.',
    })
    async returnChallengeStep(
        @Param('id') id: string,
        @Body() dto: UpdateStatusDto,
        @CurrentUser('enterpriseId') enterpriseId: string,
    ) {
        return this.challengeService.returnChallengeStep(id, dto, enterpriseId);
    }

    //*Alterar visibilidade do desafio
    @Patch('/:id/visibility')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'INNOVATION_TEAM', 'TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE')
    @ApiOperation({ summary: 'Alterar visibilidade do desafio', description: 'Permite atualizar a visibilidade de um desafio (PUBLIC ou INTERNAL).' })
    @ApiResponse({ status: 200, description: 'Visibilidade do desafio alterada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async putChallengeVisibi(@Param('id') id: string, @Body() visibility: UpdateVisibilityDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.putVisibility(id, visibility, enterpriseId)
    }

    //*Visualizar histórico de desafios do usuário logado
    @Get('historical/myhistory')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Visualizar histórico de desafios do usuário logado', description:
            'Retorna a lista de desafios criados pelo usuário autenticado.'
    })
    async historicalByUser(@CurrentUser() users: { userId: string }) {
        return this.challengeService.historialByUser(users.userId)
    }

    //*deleta um desafio(rota so para apagar avulso)
    @Delete(':id')
    @ApiOperation({ summary: 'Deleta um desafio' })
    async deleteChallenge(@Param('id') id: string) {
        return this.challengeService.deletar(id)
    }

    //* rota para filtrar por area
    @Get('filter/area')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('COLLABORATOR', 'MANAGER', 'ADMINISTRATOR', 'INNOVATION_TEAM', 'TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE')
    @ApiOperation({
        summary: 'Filtrar desafios por área envolvida',
        description:
            'Retorna os desafios que possuem a área informada como área envolvida. ' +
            'Administradores visualizam todos os desafios. Gestores e colaboradores visualizam apenas os desafios da sua empresa.',
    })
    @ApiQuery({
        name: 'involvedAreas', enum: CompanySector, required: true,
        description:
            'Área/departamento envolvido no desafio. Apenas desafios que contenham esta área serão retornados.',
        example: CompanySector.TECHNOLOGY,
    })
    @ApiResponse({ status: 200, description: 'Lista de desafios filtrados com sucesso.' })
    @ApiResponse({ status: 403, description: 'Usuário não autorizado a acessar os desafios.' })
    async filterByArea(
        @Query('involvedAreas') involvedAreas: CompanySector,
        @CurrentUser() users: { enterpriseId: string, type_user: typeUser },
    ) {
        return this.challengeService.filterByArea(involvedAreas, users.enterpriseId, users.type_user)
    }


    @Get('filters/start-date')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'ADMINISTRATOR', 'INNOVATION_TEAM', 'TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE')
    @ApiOperation({
        summary: 'Filtrar desafios por data',
        description:
            'Retorna os desafios cadastrados a partir da data informada. ' +
            'Administradores visualizam todos os desafios. Gestores e colaboradores visualizam apenas os desafios da sua empresa.',
    })
    @ApiQuery({
        name: 'Start-Date', type: String, required: true,
        description:
            'Data inicial no formato ISO (YYYY-MM-DD). Serão retornados desafios criados a partir desta data.',
        example: '2026-01-01',
    })
    @ApiQuery({
        name: 'End-Date', type: String, required: true,
        description:
            'Data final no formato ISO (YYYY-MM-DD). Serão retornados desafios criados ate esta data.',
        example: '2026-01-15',
    })
    @ApiResponse({ status: 200, description: 'Lista de desafios filtrados por data.' })
    async filterByStartDate(@Query('Start-Date') Start_Date: string, @Query('End-Date') End_Date: string, @CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
        return this.challengeService.filterByDate(Start_Date, End_Date, users.enterpriseId, users.type_user);
    }

    @Get('filter/search')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'ADMINISTRATOR', 'INNOVATION_TEAM', 'TRANSFORMATION_OFFICE', 'STEERING_COMMITTEE')
    @ApiOperation({
        summary: 'Buscar desafios por palavra-chave',
        description:
            'Realiza uma busca textual nos desafios com base na palavra-chave informada. ' +
            'A busca considera campos como nome, descrição ou relevância da dor (por que isso importa).',
    })
    @ApiQuery({
        name: 'keyword', type: String, required: true,
        description:
            'Palavra-chave utilizada para buscar desafios relacionados.',
        example: 'inovação',
    })
    @ApiResponse({ status: 200, description: 'Lista de desafios encontrados com base na palavra-chave.' })
    async searchByKeyword(@Query('keyword') keyword: string, @CurrentUser() users: { enterpriseId: string, type_user: typeUser }) {
        return this.challengeService.searchByKeyword(keyword, users.enterpriseId, users.type_user);
    }

    @Get('filter/strategic-objective')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'ADMINISTRATOR', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE')
    @ApiOperation({
        summary: 'Filtrar desafios por objetivo estratégico',
        description:
            'Retorna os desafios associados a um ou mais objetivos estratégicos. ' +
            'Administradores visualizam desafios de todas as empresas. ' +
            'Gestores e colaboradores visualizam apenas desafios da sua empresa.',
    })
    @ApiQuery({
        name: 'ids', type: String, required: true,
        description:
            'Lista de IDs dos objetivos estratégicos separados por vírgula.',
        example: 'c1533d36-535c-4aec-8dad-c532ee4379de,c1533d36-535c-4aec-8dad-c532ee4379de'
    })
    @ApiResponse({ status: 200, description: 'Lista de desafios filtrados por objetivo estratégico.' })
    @ApiResponse({ status: 403, description: 'Usuário não autorizado a acessar os desafios.' })
    async filterByStrategicObjective(
        @Query('ids') ids: string, @CurrentUser() users: { enterpriseId: string, type_user: typeUser }
    ) {
        return this.challengeService.filterByStrategicObjective(ids, users.enterpriseId, users.type_user)
    }

    //*rota para atualizar apenas o objetivo estrategico
    @Patch(':id/strategic-objectives')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'INNOVATION_TEAM', 'TRANSFORMATION_OFFICE')
    @ApiOperation({
        summary: 'Atualizar objetivos estratégicos do desafio',
        description: 'Atualiza a lista de objetivos estratégicos vinculados a um desafio específico.',
    })
    @ApiParam({ name: 'id', description: 'ID do desafio', example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ef' })
    @ApiResponse({ status: 200, description: 'Objetivos estratégicos atualizados com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos enviados na requisição.' })
    async updateStrategicObjectives(@Param('id') challengeId: string, @Body() dto: UpdateChallengeStrategicObjectiveDto) {
        return this.challengeService.updateStrategicObjectives(challengeId, dto.strategicObjectiveIds)
    }

    @Get(':id/details')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE')
    @ApiOperation({
        summary: 'Buscar desafio completo',
        description: `
Retorna todas as informações do desafio, incluindo:
- Formulário vinculado
- Template do formulário
- Perguntas do formulário
- Respostas enviadas e suas respectivas respostas
`,
    })
    @ApiParam({
        name: 'id',
        description: 'Identificador único do desafio (UUID)',
        example: 'f333f169-4d32-4058-bfc4-545d0fb4d2d9',
    })
    @ApiOkResponse({
        description: 'Desafio encontrado com formulário, perguntas e respostas',
    })
    @ApiForbiddenResponse({
        description: 'Usuário não possui permissão para acessar este desafio',
    })
    @ApiNotFoundResponse({
        description: 'Desafio não encontrado',
    })
    async getDetails(
        @CurrentUser() user: { enterpriseId: string; type_user: typeUser },
        @Param('id') id: string,
    ) {
        return this.challengeService.findDetails(id, user.enterpriseId, user.type_user,);
    }

    @Get(':id/full-challenger')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'COLLABORATOR', 'INNOVATION_TEAM', 'STEERING_COMMITTEE', 'TRANSFORMATION_OFFICE')
    @ApiOperation({
        summary: 'Retorna o desafio com todas as suas relações e dados vinculados',
        description: `
Retorna o **desafio completo**, incluindo **todas as entidades, vínculos e históricos relacionados**, abrangendo todo o ciclo de vida do desafio.

Inclui, mas não se limita a:
- Dados principais do desafio
- Proponente, empresa e usuários relacionados
- Objetivos estratégicos
- Ideias, curtidas e comentários
- Checklist e histórico de alterações
- Formulários, templates, versões, perguntas, respostas e respostas por pergunta
- Pré-triagem, decisões e triagem detalhada
- Documentos de imersão, concepção, árvore de problemas e mapa de empatia
- MVP Canvas, KPIs e liberações de experimentação
- Fase de experimentação (PoC, hipóteses, indicadores e relatórios)
- Materialização (compra), sponsor e status reports
- Match com startups e dados da startup
- Escala da solução (Solution Scale)
- Comentários do funil e curtidas
- Histórico completo de auditoria do desafio

Essa rota fornece uma **visão 360º do desafio**, consolidando **todo o ecossistema de dados vinculado a ele**.
`,
    })
    @ApiParam({
        name: 'id',
        description: 'Identificador único do desafio',
        example: 'f333f169-4d32-4058-bfc4-545d0fb4d2d9',
    })
        @ApiOkResponse({
        description: 'Desafio encontrado com formulário, perguntas e respostas',
    })
    @ApiForbiddenResponse({
        description: 'Usuário não possui permissão para acessar este desafio',
    })
    @ApiNotFoundResponse({
        description: 'Desafio não encontrado',
    })
    async getFullChallenge(
        @CurrentUser() user: { enterpriseId: string; type_user: typeUser },
        @Param('id') id: string,
    ) {
        return this.challengeService.findChallengeFull(id, user.enterpriseId, user.type_user,);
    }



    @Patch(':id/end-date')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'COLLABORATOR')
    @ApiOperation({
        summary: 'Definir ou atualizar a data final do desafio',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do desafio',
        example: 'f1c2c5f2-1f7a-4c5d-b9de-1f82f79c31c1',
    })
    @ApiBody({ type: UpdateEndDateDto })
    @ApiOkResponse({
        description: 'Data final atualizada com sucesso',
    })
    @ApiNotFoundResponse({
        description: 'Desafio não encontrado',
    })
    @ApiBadRequestResponse({
        description: 'Data inválida ou no passado',
    })
    async createEndDate(
        @Param('id') id: string,
        @Body() dto: UpdateEndDateDto,
    ) {
        return this.challengeService.createEndDate(
            id, new Date(dto.endDate),
        );
    }


    @Get('graph/gantt')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'ADMINISTRATOR', 'TRANSFORMATION_OFFICE')
    @ApiOperation({
        summary: 'Listar desafios para visualização em Gantt',
        description:
            'Retorna os desafios da empresa do usuário logado com datas de início e fim, ' +
            'formatados para visualização em gráfico de Gantt.',
    })
    @ApiOkResponse({
        description: 'Lista de desafios retornada com sucesso para Gantt.',
        schema: {
            example: [
                {
                    ideaIdentifier: 'IDEIA-20260206-0001',
                    name: 'Otimização do fluxo de atendimento',
                    problemDescription: 'Reduzir tempo de resposta ao cliente',
                    createdAt: '2026-02-01T12:00:00.000Z',
                    endDate: '2026-03-01T23:59:59.000Z',
                },
            ],
        },
    })
    async gantt(@CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.gantt(enterpriseId);
    }


    @Get('enterprise/enterpriseId/challenges-by-stage')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE', 'INNOVATION_TEAM', 'ADMINISTRATOR')
    @ApiOperation({
        summary: 'Retorna quantos desafios existem em cada etapa do funil por empresa',
    })
    @ApiResponse({
        status: 200,
        description: 'Quantidade de desafios por etapa',
        example: [
            { stage: 'GENERATION', total: 12 },
            { stage: 'PRE_SCREENING', total: 5 },
            { stage: 'DETAILED_SCREENING', total: 3 },
            { stage: 'MATERIALIZATION', total: 4 },
            { stage: 'EXPERIMENTATION', total: 2 }
        ],
    })
    async getChallengesByStage(
        @CurrentUser('enterpriseId') enterpriseId: string,
    ) {
        return await this.challengeService.getChallengesCountByStage(enterpriseId);
    }


    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Obter relatório final do funil',
        description: 'Retorna todas as informações consolidadas do relatório final do funil a partir do seu ID DO DESAFIO.'
    })
    @ApiParam({ name: 'id', description: 'ID do DESAFIO utilizado para gerar o relatório final', example: 'b3f2c1a4-9e7d-4c2a-8f1b-123456789abc' })
    @ApiOkResponse({ description: 'Relatório final do funil retornado com sucesso' })
    @ApiNotFoundResponse({ description: 'Funil não encontrado' })
    @ApiForbiddenResponse({ description: 'Usuário não possui permissão para acessar este recurso' })
    @Get('finalReport/:id')
    async finalReport(@Param('id') id: string) {
        return this.challengeService.finalReport(id)
    }

    @Get(':id/history')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'STEERING_COMMITTEE')
    @ApiOperation({
        summary: 'Recupera o histórico completo de auditoria do desafio',
        description: 'Retorna todas as criações, edições e deleções relacionadas a este desafio e seus documentos.'
    })
    @ApiParam({ name: 'id', description: 'ID do Desafio' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async getChallengeHistory(@Param('id') id: string) {
        return this.challengeService.getHistory(id);
    }
}