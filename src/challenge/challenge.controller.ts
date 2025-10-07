import { Body, Controller, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ChallengeService } from './challenge.service';
import { createChallengeDto } from './dto/create_challenge.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { UpdateChallengeDto } from './dto/update_challenge.dto';
import { ChallengeStatus, typeUser } from '@prisma/client';
import { UpdateStatusDto } from './dto/update_status.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { Roles } from 'src/decorators/roles.decorator';
import { UpdateVisibilityDto } from './dto/update_visibility.dto';

@Controller('challenge')
export class ChallengeController {
    constructor(private readonly challengeService: ChallengeService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.COMMON)
    @ApiBody({ type: createChallengeDto })
    @ApiOperation({ summary: 'Criar novo desafio' })
    async createChallenge(@Body() data: createChallengeDto, @CurrentUser('enterpriseId') enterpriseId: string,
        @CurrentUser('userId') userId: string,) {
        return this.challengeService.createChallenge(data, enterpriseId, userId)
    }

    @ApiOperation({ summary: 'Listar apenas os desafios publicos' })
    @Get('public')
    async chePublic() {
        return this.challengeService.challengePublic()
    }

    @ApiOperation({ summary: 'Listar todos os desafios da empresa do usuario logado' })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR)
    @Get()
    async getChallenge(@CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.findAll(enterpriseId)
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR)
    @ApiOperation({ summary: 'Retornar um desafio pelo ID' })
    async findUnique(@Param('id') id: string, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.findChallenge(id, enterpriseId)
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR)
    @ApiOperation({ summary: 'Atualizar um desafio' })
    async UpdateChallenge(@Param('id') id: string, @Body() data: UpdateChallengeDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.updateChallenge(id, data, enterpriseId)
    }

    @Get('search/:status')
    @ApiQuery({
        name: 'status',
        enum: ChallengeStatus, // dropdown
        required: true,
        description:
            'Selecione um status para filtrar os desafios.',
        example: 'GENERATION',
    })
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER, typeUser.COMMON, typeUser.EVALUATOR)
    @ApiOperation({ summary: 'Lista os desafios de acordo com seu status' })
    async statusChallenge(@Query('status') status: ChallengeStatus, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.returnChallengeStatus(status, enterpriseId)
    }

    @Patch('/:id/status')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'Alterar apenas o status de um desafio' })
    async putChallenge(@Param('id') id: string, @Body() status: UpdateStatusDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.putStatus(id, status, enterpriseId)
    }

    
    @Patch('/:id/visibility')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'Alterar a visibilidade de um desafio' })
    async putChallengeVisibi(@Param('id') id: string, @Body() visibility: UpdateVisibilityDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.challengeService.putVisibility(id, visibility, enterpriseId)
    }


}
