import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CommentsFunnelService } from './comments_funnel.service';
import { ApiBearerAuth, ApiBody, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { CreateCommentFunnelDto } from './dto/create_comments_funnel.dto';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { Context } from '@prisma/client';
import { UpdateCommentFunnel } from './dto/update_comments_funnel.dto';
import { Roles } from 'src/Common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('comments-funnel')
export class CommentsFunnelController {
    constructor(private readonly service: CommentsFunnelService) { }

    //*criar comentario de tags
    @Post(':id')
    @ApiOperation({
        summary: 'Adicionar comentário ao contexto/tag do funil',
        description:
            'Cria um novo comentário em um contexto (tag) específico do funil de inovação. Somente usuários vinculados à empresa proprietária do desafio podem comentar.',
    })
    @ApiResponse({ status: 201, description: 'Comentário criado com sucesso.' })
    @ApiBody({ type: CreateCommentFunnelDto })
    async create(@Param('id') id: string, @Body() dto: CreateCommentFunnelDto, @CurrentUser() users: { userId: string, enterpriseId: string }) {
        return this.service.create(id, users.userId, users.enterpriseId, dto)
    }


    //*curtir/remover like
    @Post(':id/like')
    @ApiOperation({
        summary: 'Curtir ou remover like de um comentário',
        description:
            'Permite ao usuário curtir ou remover o like de um comentário existente. A ação funciona como um toggle — se o like já existir, será removido.',
    })
    @ApiOperation({
        summary: 'Dar like em um comentario', description:
            'Permite ao usuário curtir ou remover o like de uma comentario existente. Se o usuário já tiver curtido, a ação será revertida (toggle).',
    })
    @ApiParam({ name: 'id', description: 'ID da ideia que será curtida/descurtida', example: '321e4567-e89b-12d3-a456-426614174111', })
    @ApiResponse({ status: 200, description: 'Like adicionado ou removido com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
    @ApiResponse({ status: 404, description: 'comentario não encontrada.' })
    async createLike(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
        return this.service.toggleLike(user.userId, id);
    }

    //*filtrar por tags/contexto
    @Get('filter/context/:id')
    @ApiOperation({ summary: 'Filtrar comentários por tecnologias (contextos)' })
    @ApiResponse({ status: 200, description: 'Comentários filtrados com sucesso.' })
    @ApiQuery({
        name: 'context',
        required: true,
        type: [String],
        enum: Object.values(Context),
        description: 'Lista de contextos para filtrar',
        example: ['DESCRIPTION', 'AI'],
    })
    async technologyFilter(@Param('id') id: string, @Query('context') context: Context[] | Context) {
        // transforma em array se vier como string única
        const contexts = Array.isArray(context) ? context : [context];
        return this.service.technologyFilter(id, contexts);
    }

    //*atualizar comentario
    @Put(':id')
    @ApiOperation({
        summary: 'Atualizar comentário do funil',
        description:
            'Permite ao autor de um comentário atualizar o conteúdo. Comentários só podem ser editados pelo usuário que os criou.',
    })
    @ApiBody({ type: UpdateCommentFunnel })
    async update(@Param('id') id: string, @CurrentUser() users: { userId: string }, @Body() dto: UpdateCommentFunnel) {
        return this.service.update(id, users.userId, dto)
    }


    @Delete(':id')
    @ApiOperation({ summary: 'Excluir comentário', description: 'Remove um comentário feito em uma ideia.Somente o **gestor da empresa** ou o **autor do comentario** pode executar esta ação.', })
    @ApiParam({ name: 'id', description: 'ID do comentário que será removido', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiForbiddenResponse({ description: 'Usuário não tem permissão para remover este comentário.', })
    @ApiNotFoundResponse({ description: 'Comentário não encontrado.' })
    async delete(@Param('id') id: string, @CurrentUser() user: { userId: string; type_user: string; enterpriseId: string }) {
        return this.service.delete(id, user);
    }

}
