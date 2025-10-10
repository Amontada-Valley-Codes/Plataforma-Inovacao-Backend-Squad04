import { Body, Controller, Delete, Param, Post, Put, UseGuards } from '@nestjs/common';
import { CommentIdeiaService } from './comment-ideia.service';
import { ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { CreateCommentIdeia } from './dto/create_ideia.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UpdateCommentIdeia } from './dto/update_ideia.dto';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@Controller('comment-ideia')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CommentIdeiaController {
    constructor(private readonly commentService: CommentIdeiaService) { }

    @Post(':id')
    @ApiBody({ type: CreateCommentIdeia })
    @ApiParam({
        name: 'id',
        description: 'ID da ideia onde o usuario vai',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    async create(@Body() dto: CreateCommentIdeia, @Param('id') id: string, @CurrentUser() user: { userId: string }) {
        return this.commentService.create(dto.comment, id, user.userId)
    }


    @Put(':id')
    @ApiParam({
        name: 'id',
        description: 'ID do comentário que o usuário fez na ideia',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({ type: UpdateCommentIdeia })
    async update( @Body() dto: UpdateCommentIdeia, @Param('id') id: string, @CurrentUser() user: { userId: string },) {
        return this.commentService.update(id, user.userId, dto);
    }

    @Delete(':id')
    @ApiParam({
        name: 'id',
        description: 'ID do comentário a ser removido',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @Roles(typeUser.ADMINISTRATOR, typeUser.COMMON, typeUser.EVALUATOR, typeUser.MANAGER)
    async delete(@Param('id') id: string, @CurrentUser() user: { userId: string; type_user: string; enterpriseId: string }) {
        return this.commentService.delete(id, user);
    }

}
