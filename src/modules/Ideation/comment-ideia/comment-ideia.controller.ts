import { Body, Controller, Delete, Param, Post, Put, UseGuards } from '@nestjs/common';
import { CommentIdeiaService } from './comment-ideia.service';
import { ApiBearerAuth, ApiBody, ApiForbiddenResponse, ApiNotFoundResponse, ApiOperation, ApiParam } from '@nestjs/swagger';
import { CreateCommentIdeia } from './dto/create_ideia-comment.dto';
import { CurrentUser } from 'src/Common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/Common/auth/guards/jwt.guard';
import { RolesGuard } from 'src/Common/auth/guards/roles.guard';
import { UpdateCommentIdeia } from './dto/update_ideia-comment.dto';
import { Roles } from 'src/Common/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@Controller('comment-ideia')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CommentIdeiaController {
    constructor(private readonly commentService: CommentIdeiaService) { }

    @Post(':id')
    @ApiOperation({ summary: 'Criar comentário em uma ideia', description: 'Permite que o usuário comente em uma ideia existente. O comentário ficará vinculado ao ID da ideia informada.' })
    @ApiParam({ name: 'id', description: 'ID da ideia onde o comentário será criado', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiBody({ description: 'Conteúdo do comentário que será adicionado à ideia.', type: CreateCommentIdeia })
    @ApiNotFoundResponse({ description: 'Ideia não encontrada.' })
    async create(@Body() dto: CreateCommentIdeia, @Param('id') id: string, @CurrentUser() user: { userId: string }) {
        return this.commentService.create(dto.comment, id, user.userId)
    }


    @Put(':id')
    @ApiOperation({ summary: 'Atualizar comentário', description: 'Permite que o autor edite o próprio comentário feito em uma ideia.', })
    @ApiParam({ name: 'id', description: 'ID do comentário que será atualizado', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiBody({ description: 'Novo conteúdo do comentário.', type: UpdateCommentIdeia })
    @ApiForbiddenResponse({ description: 'Usuário não tem permissão para editar este comentário.' })
    @ApiNotFoundResponse({ description: 'Comentário não encontrado.' })
    async update(@Body() dto: UpdateCommentIdeia, @Param('id') id: string, @CurrentUser() user: { userId: string },) {
        return this.commentService.update(id, user.userId, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Excluir comentário', description: 'Remove um comentário feito em uma ideia.Somente o **gestor da empresa** ou o **autor do comentario** pode executar esta ação.', })
    @ApiParam({ name: 'id', description: 'ID do comentário que será removido', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiForbiddenResponse({ description: 'Usuário não tem permissão para remover este comentário.', })
    @ApiNotFoundResponse({ description: 'Comentário não encontrado.' })
    @Roles(typeUser.ADMINISTRATOR, 'COLLABORATOR', 'MANAGER')
    async delete(@Param('id') id: string, @CurrentUser() user: { userId: string; type_user: string; enterpriseId: string }) {
        return this.commentService.delete(id, user);
    }

}
