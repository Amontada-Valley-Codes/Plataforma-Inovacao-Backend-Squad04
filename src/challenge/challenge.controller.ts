import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ChallengeStatus, typeUser } from '@prisma/client';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { UpdateStatusDto } from './dto/update_status.dto';

@Controller('challenges')
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService) { }

    @Post()
    @ApiBody({ type: createChallengeDto })
    @ApiOperation({ summary: 'Criar novo desafio' })
    async createChallenge(@Body() data: createChallengeDto) {
        return this.challengeService.createChallenge(data)
    }

    @ApiOperation({ summary: 'Listar todos os desafios' })
    @Get()
    async getChallenge() {
        return this.challengeService.findAll()
    }

    @Get(':id')
    @ApiOperation({ summary: 'Retornar um desafio pelo ID' })
    async findUnique(@Param('id') id: string) {
        return this.challengeService.findChallenge(id)
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar um desafio' })
    async UpdateChallenge(@Param('id') id: string, @Body() data: UpdateChallengeDto) {
        return this.challengeService.updateChallege(id, data)
    }

    // @Delete(':id')
    // @ApiOperation({ summary: 'Deletar um desafio' })
    // async deleteChallenge(@Param('id') id: string) {
    //     return this.challengeService.deleteChallenge(id)
    // }


    //necessario id do usuario para funcionar(extraido atraves de token)
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.COMUM)
    @ApiOperation({ summary: 'Adicionar comentário em um desafio' })
    @Post('comments/:id')
    @ApiBody({
        description: 'Criar comentário',
        schema: {
            type: 'object',
            properties: {
                comments: { type: 'string', example: 'Praça Central' },
            },
        },
    })
    async comments(
        @CurrentUser() user: { userId: string },
        @Body('comments') comments: string,
        @Param('id') id: string,
    ) {
        return this.challengeService.comments(user.userId, comments, id);
    }


    @Get('/:id/comments')
    @ApiOperation({ summary: 'Listar desafios com ideias,curtidas e informações do usuário' })
    async comments1(
        @Param('id') id: string,
    ) {
        return this.challengeService.returnChallengeWithIdeasAndSortedLikes(id);
    }

    @Get('search/:status')
    @ApiOperation({ summary: 'Lista os desafios de acordo com seu status' })
    async statusChallenge(@Param('status') status: ChallengeStatus) {
        return this.challengeService.returnChallengeStatus(status)
    }

    @Patch('/:id/status')
    @ApiOperation({ summary: 'Atualizar apenas o status de um desafio' })
    async putChallenge(@Param('id') id: string, @Body() status: UpdateStatusDto
    ) {
        return this.challengeService.putStatus(id, status)
    }

    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Post(':id/vote')
    @ApiOperation({ summary: 'dar like em uma ideia' })
    async createVote(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
        return this.challengeService.toggleLike(user.userId, id);
    }


}
