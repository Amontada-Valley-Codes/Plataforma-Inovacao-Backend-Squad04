import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { IdeiaService } from './ideia.service';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CreateIdeiaDto } from './dto/create_ideia.dto';
import { UpdateIdeiaDto } from './dto/update_ideia.dto';


@Controller('ideia')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class IdeiaController {
    constructor(private readonly ideaService: IdeiaService) { }

    //*criar nova ideia
    @ApiOperation({ summary: 'Adicionar nova ideia em um desafio', description: 'Cria uma nova ideia associada a um desafio específico. O usuário precisa estar autenticado.', })
    @ApiParam({ name: 'id', description: 'ID do desafio onde a ideia será adicionada', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiBody({ type: CreateIdeiaDto })
    @ApiResponse({ status: 201, description: 'Ideia criada com sucesso.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos.' })
    @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
    @Post('/:id')
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR, typeUser.STARTUP)
    async idea(@CurrentUser() user: { userId: string }, @Body('ideia') ideia: string, @Param('id') id: string,) {
        return this.ideaService.comments(user.userId, ideia, id);
    }

    //*curtir/remover like
    @Post(':id/like')
    @ApiOperation({
        summary: 'Dar like em uma ideia', description:
            'Permite ao usuário curtir ou remover o like de uma ideia existente. Se o usuário já tiver curtido, a ação será revertida (toggle).',
    })
    @ApiParam({ name: 'id', description: 'ID da ideia que será curtida/descurtida', example: '321e4567-e89b-12d3-a456-426614174111', })
    @ApiResponse({ status: 200, description: 'Like adicionado ou removido com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
    @ApiResponse({ status: 404, description: 'Ideia não encontrada.' })
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR, typeUser.STARTUP)
    async createLike(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
        return this.ideaService.toggleLike(user.userId, id);
    }

    //*listar ideias do desafio
    @Get('/:id/ideias')
    @ApiOperation({
        summary: 'Listar ideias de um desafio', description:
            'Retorna todas as ideias associadas a um desafio específico, incluindo quantidade de curtidas e informações dos usuários que criaram as ideias. As ideias são retornadas ordenadas por número de curtidas.',
    })
    @ApiParam({ name: 'id', description: 'ID do desafio cujas ideias serão listadas', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiResponse({ status: 200, description: 'Lista de ideias retornada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR, typeUser.STARTUP)
    async Returnideias(@Param('id') id: string) {
        return this.ideaService.returnChallengeWithIdeasAndSortedLikes(id);
    }

    //*atualizar ideia(somente o autor da ideia)
    @Put(':id')
    @ApiOperation({ summary: 'Atualizar uma ideia existente', description: 'Permite que o autor da ideia atualize as informações da sua proposta. Apenas o **criador da ideia** pode realizar esta ação.' })
    @ApiParam({ name: 'id', description: 'ID da ideia que o usuário criou no desafio', example: '123e4567-e89b-12d3-a456-426614174000' })
    @ApiBody({ description: 'Dados que serão atualizados na ideia', type: UpdateIdeiaDto })
    @ApiForbiddenResponse({ description: 'Usuário não tem permissão para atualizar esta ideia.' })
    @ApiNotFoundResponse({ description: 'Ideia não encontrada.' })
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR, typeUser.STARTUP)
    async update(@Body() dto: UpdateIdeiaDto, @Param('id') id: string, @CurrentUser() user: { userId: string },) {
        return this.ideaService.update(id, user.userId, dto);
    }

    //*deletar ideia de um desafio(GESTOR DA EMPRESA E DONO DA IDEIA)
    @Delete(':id')
    @ApiOperation({ summary: 'Excluir uma ideia', description: 'Remove uma ideia associada a um desafio. Somente o **gestor da empresa** ou o **autor da ideia** pode executar esta ação.' })
    @ApiParam({ name: 'id', description: 'ID da ideia a ser removida', example: '123e4567-e89b-12d3-a456-426614174000' })
    @ApiForbiddenResponse({ description: 'Usuário não tem permissão para remover esta ideia.' })
    @ApiNotFoundResponse({ description: 'Ideia não encontrada.' })
    @Roles(typeUser.ADMINISTRATOR, typeUser.COMMON, typeUser.EVALUATOR, typeUser.MANAGER, typeUser.STARTUP)
    async delete(@Param('id') id: string, @CurrentUser() user: { userId: string; type_user: string; enterpriseId: string }) {
        return this.ideaService.delete(id, user);
    }


    // GET /ideias/paginadas?page=1&limit=10
    @Get('paginadas')
    @ApiOperation({ summary: 'Lista ideias paginadas por desafio' })
    @ApiQuery({
        name: 'challengeId',
        required: true,
        description: 'ID do desafio para filtrar ideias',
        example: 'clz0pbn620000x8p77vxqk4q9',
    })
    @ApiQuery({ name: 'page', required: false, description: 'Número da página', example: 1 })
    @ApiQuery({ name: 'limit', required: false, description: 'Itens por página', example: 10 })
    @ApiResponse({
        status: 200,
        description: 'Lista de ideias paginadas retornada com sucesso.',
    })
    async findPaginatedIdeias(
        @Query('challengeId') challengeId: string,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    ) {
        return this.ideaService.findPaginatedIdeias(page, limit, challengeId);
    }


    @Patch('approved/:id')
    @Roles('EVALUATOR', 'MANAGER')
    @ApiOperation({
        summary: 'Aprovar ideia',
        description:
            'Permite que um usuário autorizado (AVALIADOR OU GESTOR) aprove uma ideia pendente. O status da ideia será alterado para `APPROVED`.'
    })
    @ApiParam({ name: 'id', type: String, description: 'ID da ideia a ser aprovada', example: 'b7f46e2a-8a2a-4f2d-9b32-6a8f4c5d9f1a' })
    @ApiResponse({ status: 200, description: 'Ideia aprovada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Ideia não encontrada.' })
    async approved(@Param('id') id: string) {
        return this.ideaService.approved(id)
    }

    @Patch('rejected/:id')
    @Roles('EVALUATOR', 'MANAGER')
    @ApiOperation({
        summary: 'Rejeitar ideia',
        description: 'Permite que um usuário autorizado(AVALIADOR OU GESTOR) rejeite uma ideia pendente. O status da ideia será alterado para `REJECTED`.'
    })
    @ApiParam({ name: 'id', type: String, description: 'ID da ideia a ser rejeitada', example: 'b7f46e2a-8a2a-4f2d-9b32-6a8f4c5d9f1a' })
    @ApiResponse({ status: 200, description: 'Ideia rejeitada com sucesso.' })
    @ApiResponse({ status: 404, description: 'Ideia não encontrada.' })
    async rejected(@Param('id') id: string) {
        return this.ideaService.rejected(id)
    }
}
