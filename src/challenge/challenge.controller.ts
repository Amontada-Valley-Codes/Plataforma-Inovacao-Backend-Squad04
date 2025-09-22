import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBearerAuth, ApiBody, ApiOperation } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { typeUser } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';

@Controller('challenge')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService) { }

    @Post()
    @Roles(typeUser.GESTOR)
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
    @Roles(typeUser.GESTOR, typeUser.ADMINISTRADOR, typeUser.AVALIADOR)

    async getChallenge() {
        return this.challengeService.findAll()
    }

    @Get(':id')
    @Roles (typeUser.GESTOR, typeUser.ADMINISTRADOR, typeUser.AVALIADOR)
    @ApiOperation({ summary: 'Retornar um desafio pelo ID' })
    async findUnique(@Param('id') id: string) {
        return this.challengeService.findChallenge(id)
    }

    @Put(':id')
    @Roles(typeUser.GESTOR, typeUser.ADMINISTRADOR)
    @ApiOperation({ summary: 'Atualizar um desafio' })
    async UpdateChallenge(@Param('id') id: string, @Body() data: UpdateChallengeDto) {
        return this.challengeService.updateChallege(id, data)
    }

    @Delete(':id')
    @Roles(typeUser.GESTOR, typeUser.ADMINISTRADOR)
    @ApiOperation({ summary: 'Deletar um desafio' })
    async deleteChallenge(@Param('id') id: string) {
        return this.challengeService.deleteChallenge(id)
    }


}
