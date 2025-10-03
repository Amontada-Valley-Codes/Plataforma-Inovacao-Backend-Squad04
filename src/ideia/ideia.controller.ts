import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { IdeiaService } from './ideia.service';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Roles(typeUser.MANAGER)
@Controller('ideia')
export class IdeiaController {
    constructor(private readonly ideaService: IdeiaService) { }

    @ApiOperation({ summary: 'Adicionar nova ideia em um desafio' })
    @ApiParam({
        name: 'id',
        description: 'ID do desafio',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @Post('/:id')
    @ApiBody({
        description: 'Criar nova ideia',
        schema: {
            type: 'object',
            properties: {
                ideia: { type: 'string', example: 'Praça Central' },
            },
        },
    })
    async idea(
        @CurrentUser() user: { userId: string },
        @Body('ideia') ideia: string,
        @Param('id') id: string,
    ) {
        return this.ideaService.comments(user.userId, ideia, id);
    }


    @Post(':id/like')
    @ApiParam({
        name: 'id',
        description: 'ID da ideia',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiOperation({ summary: 'dar like em uma ideia' })
    async createLike(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
        return this.ideaService.toggleLike(user.userId, id);
    }

    @Get('/:id/ideias')
    @ApiParam({
        name: 'id',
        description: 'ID do desafio',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiOperation({ summary: 'Listar desafios com ideias,curtidas e informações do usuário' })
    async Returnideias(
        @Param('id') id: string,
    ) {
        return this.ideaService.returnChallengeWithIdeasAndSortedLikes(id);
    }



}
