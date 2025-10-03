import { Body, Controller, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBody, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { ChallengeStatus } from '@prisma/client';
import { UpdateStatusDto } from './dto/update_status.dto';

@Controller('challenge')
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService) { }

    @Post()
    @ApiBody({ type: createChallengeDto })
    @ApiOperation({ summary: 'Criar novo desafio' })
    async createChallenge(@Body() data: createChallengeDto) {
        return this.challengeService.createChallenge(data)
    }

    @ApiOperation({ summary: 'Listar todos os desafios somente publicos' })
    @Get()
    async chePublic() {
        return this.challengeService.chellengePublic()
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
    @ApiOperation({ summary: 'Atualizar um desafio' })
    async UpdateChallenge(@Param('id') id: string, @Body() data: UpdateChallengeDto) {
        return this.challengeService.updateChallege(id, data)
    }

    @Get('search/:status')
    @ApiQuery({
        name: 'status',
        enum: ChallengeStatus, // dropdown
        required: true,
        description:
            'Selecione um problema para filtrar os desafios.',
        example: 'GENERATION',
    })
    @ApiOperation({ summary: 'Lista os desafios de acordo com seu status' })
    async statusChallenge(@Query('status') status: ChallengeStatus) {
        return this.challengeService.returnChallengeStatus(status)
    }

    @Patch('/:id/status')
    @ApiOperation({ summary: 'Atualizar apenas o status de um desafio' })
    async putChallenge(@Param('id') id: string, @Body() status: UpdateStatusDto
    ) {
        return this.challengeService.putStatus(id, status)
    }

}
