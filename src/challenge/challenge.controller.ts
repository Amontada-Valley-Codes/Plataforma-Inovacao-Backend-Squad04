import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';

@Controller('challenge')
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
    @ApiOperation({ summary: 'Atualizar um desafio'})
    async UpdateChallenge(@Param('id') id: string, @Body() data: UpdateChallengeDto) {
        return this.challengeService.updateChallege(id, data)
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Deletar um desafio' })
    async deleteChallenge(@Param('id') id: string) {
        return this.challengeService.deleteChallenge(id)
    }


}
