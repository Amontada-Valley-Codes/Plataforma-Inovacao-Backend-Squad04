import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { ChallengeStatus, typeUser } from '@prisma/client';
import { UpdateStatusDto } from './dto/update_status.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { VoteChallengeDto } from './dto/vote-challenge.dto';

@Controller('challenge')
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService) { }

    //*Cria um novo desafio(APENAS USUARIO COMUM)
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.COMMON, typeUser.EVALUATOR, typeUser.MANAGER)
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

    //*Lista os desafios da empresa do usuario logado / admin ver todos os desafios
    @ApiOperation({ summary: 'Listar desafios da empresa', description: 'Retorna todos os desafios da empresa do usuário logado.' })
    @ApiResponse({ status: 200, description: 'Lista de desafios da empresa retornada com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autorizado.' })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR)
    @Get()
    async getChallenge(@CurrentUser('enterpriseId') enterpriseId: string, @CurrentUser('type_user') typeUser: typeUser) {
        return this.challengeService.findAll(enterpriseId, typeUser)
    }

    //*Histórico de desafios (status aprovado ou reprovado)
    @Get('/historical')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER', 'ADMINISTRATOR', 'EVALUATOR')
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
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR)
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
    @Roles(typeUser.COMMON)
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
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR)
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
    @Roles(typeUser.MANAGER, typeUser.EVALUATOR)
    @ApiOperation({ summary: 'Alterar status do desafio', description: 'Atualiza apenas o status de um desafio específico.(GENERATION, PRE_SCREENING, IDEATION, DETAILED_SCREENING, EXPERIMENTATION, APPROVE, DISAPPROVE' })
    @ApiResponse({ status: 200, description: 'Status do desafio atualizado com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async putChallenge(@Param('id') id: string, @Body() status: UpdateStatusDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.putStatus(id, status, enterpriseId)
    }

    //*Alterar visibilidade do desafio
    @Patch('/:id/visibility')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'Alterar visibilidade do desafio', description: 'Permite atualizar a visibilidade de um desafio (PUBLIC ou INTERNAL).' })
    @ApiResponse({ status: 200, description: 'Visibilidade do desafio alterada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    async putChallengeVisibi(@Param('id') id: string, @Body() visibility: UpdateVisibilityDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.putVisibility(id, visibility, enterpriseId)
    }

    //*Votar em um desafio na etapa de pre-triagem
    @Post('vote/:id/pre-screening')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiBody({ type: VoteChallengeDto })
    @Roles('EVALUATOR', 'MANAGER')
    @ApiResponse({ status: 200, description: 'Votação registrada com sucesso.' })
    @ApiOperation({ summary: 'votação da etapa de PRE TRIAGEM' })
    async vote(
        @Param('id') id: string,
        @Body() body: { strategicAlignment: number; innovativePotential: number; businessRelevance: number },
        @CurrentUser('userId') userId: string
    ) {
        return this.challengeService.voteChallenge(userId, id, body);
    }

    //*resultado da votação de etapa de pre triagem
    @Get('result/:id/pre-screening')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiResponse({ status: 200, description: 'Dados retornados com sucesso.' })
    @ApiOperation({ summary: 'Retorna a porcentagem e usuarios que votaram na etapa de PRE TRIAGEM' })
    @Roles('EVALUATOR', 'MANAGER')
    async result(@Param('id') id: string, @CurrentUser() users: { userId: string }) {
        return this.challengeService.calculateChallengePercentage(id, users.userId);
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

}