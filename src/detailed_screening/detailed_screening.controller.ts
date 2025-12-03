import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { DetailedScreeningService } from './detailed_screening.service';
import { CreateTriagemDto } from './dto/create_triagem.dto';
import { UpdateTriagemDto } from './dto/update-triagem.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { CreateTriagemVotoDto } from './dto/create-triagem-voto.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('detailed-screening')
export class DetailedScreeningController {
    constructor(private readonly detailedScreeningService: DetailedScreeningService) { }

    //*Cria uma nova triagem detalhada
    @Post(':challengeId')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Criar triagem detalhada (somente 1 por desafio)' })
    @ApiBody({ type: CreateTriagemDto })
    async create(@Param('challengeId') challengeId: string, @Body() data: CreateTriagemDto, @CurrentUser('userId') userId: string) {
        return this.detailedScreeningService.create(data, userId, challengeId)
    }

    //*Buscar triagem detalhada de um desafio
    @Get(':challengeId')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Buscar triagem detalhada de um desafio' })
    async findByChallenge(@Param('challengeId') challengeId: string, @CurrentUser('userId') userId: string ) {
        return this.detailedScreeningService.findByChallenge(challengeId,userId);
    }

    //*Atualizar triagem detalhada (somente o criador)
    @Put(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Atualizar triagem detalhada (somente o criador)' })
    @ApiBody({ type: UpdateTriagemDto })
    async update(@Param('id') id: string, @Body() data: UpdateTriagemDto, @CurrentUser('userId') userId: string) {
        return this.detailedScreeningService.update(id, data, userId);
    }

    //*Deletar triagem detalhada (somente o criador)
    @Delete(':id')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Deletar triagem detalhada (somente o criador)' })
    async remove(@Param('id') id: string, @CurrentUser('userId') userId: string) {
        return this.detailedScreeningService.remove(id, userId);
    }

    //*Enviar voto na triagem
    @Post(':triagemId/vote')
    @Roles('MANAGER', 'EVALUATOR')
    @ApiOperation({ summary: 'Enviar voto em uma triagem' })
    @ApiBody({ type: CreateTriagemVotoDto })
    async vote(@Param('triagemId') triagemId: string, @Body() data: CreateTriagemVotoDto, @CurrentUser('userId') userId: string) {
        return this.detailedScreeningService.vote(triagemId, userId, data);
    }

}

