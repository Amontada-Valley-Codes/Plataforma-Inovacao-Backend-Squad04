import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { CommentIdeiaService } from './comment-ideia.service';
import { ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { CreateCommentIdeia } from './dto/create_ideia.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('comment-ideia')
export class CommentIdeiaController {
    constructor(private readonly commentService: CommentIdeiaService) { }

    @Post(':id')
    @ApiBody({ type: CreateCommentIdeia })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @ApiParam({
        name: 'id',
        description: 'ID da ideia onde o usuario vai',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    async create(@Body() comment_ideia: string, @Param('id') id: string, @CurrentUser('usersId') usersId: string) {
        return this.commentService.create(comment_ideia, id, usersId)
    }
}
