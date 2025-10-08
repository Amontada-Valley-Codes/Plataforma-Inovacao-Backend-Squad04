import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { IdeiaService } from './ideia.service';
import { Roles } from 'src/decorators/roles.decorator';
import { typeUser } from '@prisma/client';
import { RolesGuard } from 'src/auth/guards/roles.guard';


@Controller('ideia')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class IdeiaController {
    constructor(private readonly ideaService: IdeiaService) { }

    @ApiOperation({
        summary: 'Adicionar nova ideia em um desafio',
        description: 'Cria uma nova ideia associada a um desafio específico. O usuário precisa estar autenticado.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do desafio onde a ideia será adicionada',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({
        description: 'Objeto com a ideia a ser criada',
        schema: {
            type: 'object',
            properties: {
                ideia: { type: 'string', example: 'Criar uma praça central com área de lazer e wi-fi gratuito.' },
            },
            required: ['ideia'],
        },
    })
    @ApiResponse({ status: 201, description: 'Ideia criada com sucesso.' })
    @ApiResponse({ status: 400, description: 'Dados inválidos.' })
    @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
    @Post('/:id')
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR)
    async idea(
        @CurrentUser() user: { userId: string },
        @Body('ideia') ideia: string,
        @Param('id') id: string,
    ) {
        return this.ideaService.comments(user.userId, ideia, id);
    }


    @Post(':id/like')
    @ApiOperation({
        summary: 'Dar like em uma ideia',
        description:
            'Permite ao usuário curtir ou remover o like de uma ideia existente. Se o usuário já tiver curtido, a ação será revertida (toggle).',
    })
    @ApiParam({
        name: 'id',
        description: 'ID da ideia que será curtida/descurtida',
        example: '321e4567-e89b-12d3-a456-426614174111',
    })
    @ApiResponse({ status: 200, description: 'Like adicionado ou removido com sucesso.' })
    @ApiResponse({ status: 401, description: 'Usuário não autenticado.' })
    @ApiResponse({ status: 404, description: 'Ideia não encontrada.' })
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR)
    async createLike(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
        return this.ideaService.toggleLike(user.userId, id);
    }

    @Get('/:id/ideias')
    @ApiOperation({
        summary: 'Listar ideias de um desafio',
        description:
            'Retorna todas as ideias associadas a um desafio específico, incluindo quantidade de curtidas e informações dos usuários que criaram as ideias. As ideias são retornadas ordenadas por número de curtidas.',
    })
    @ApiParam({
        name: 'id',
        description: 'ID do desafio cujas ideias serão listadas',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Lista de ideias retornada com sucesso.',
        schema: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: '987e6543-e21b-32d1-a654-426614170999' },
                    ideia: { type: 'string', example: 'Implementar coleta seletiva nos bairros centrais.' },
                    likes: { type: 'number', example: 42 },
                    user: {
                        type: 'object',
                        properties: {
                            id: { type: 'string', example: 'user-1234-5678' },
                            name: { type: 'string', example: 'João Silva' },
                        },
                    },
                },
            },
        },
    })
    @ApiResponse({ status: 404, description: 'Desafio não encontrado.' })
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR, typeUser.ADMINISTRATOR)
    async Returnideias(
        @Param('id') id: string,
    ) {
        return this.ideaService.returnChallengeWithIdeasAndSortedLikes(id);
    }



}
