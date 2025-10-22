import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "src/auth/guards/jwt.guard";
import { RolesGuard } from "src/auth/guards/roles.guard";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam } from "@nestjs/swagger";
import { CurrentUser } from "src/decorators/current-user.decorator";
import { MatchService } from "./match.service";
import { Roles } from "src/decorators/roles.decorator";
import { CreateMatchDto } from "./dto/create_match.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('startupMatch')
export class StartupMatchController {
    constructor(private readonly matchService: MatchService) { }

    //*startup aceita participar do desafio
    @Patch('/:id')
    @Roles('STARTUP')
    @ApiOperation({ summary: 'startup aceita convite para participar do desafio.' })
    @ApiParam({ name: 'id', description: 'ID do convite', example: '123e4567-e89b-12d3-a456-426614174000' })
    async accept(@Param('id') id: string) {
        return this.matchService.acceptStartup(id)
    }

    //*startup solicita participar do desafio
    @Post('/:challengeId/invite/:enterpriseId')
    @Roles('STARTUP')
    @ApiParam({ name: 'challengeId', description: 'ID do desafio', example: '123e34357-e89b-12d3-a346-42663434174000', })
    @ApiParam({ name: 'enterpriseId', description: 'ID da empresa responsavel pelo desafio.', example: '123e4567-e89b-12d3-a456-426614174000', })
    @ApiOperation({ summary: 'startup solicita participar do desafio.' })
    @ApiBody({ type: CreateMatchDto })
    async inviteStartup(@Param('challengeId') challengeId: string, @Param('enterpriseId') enterpriseId: string, @CurrentUser() users: { startupId: string }, @Body() dto: CreateMatchDto) {
        return this.matchService.candidate(challengeId, users.startupId, enterpriseId, dto)
    }

    //*startup cancela convite/solicitação para desafio.
    @Patch('/:id/deny')
    @Roles('STARTUP')
    @ApiOperation({
        summary: 'Cancelar convite ou solicitação de participação pela startup',
        description: 'Permite que a startup cancele um convite recebido ou uma solicitação de participação enviada para um desafio. Após o cancelamento, não será possível reenviar nova candidatura ou aceitar o mesmo convite para este desafio.',
    })
    @ApiParam({ name: 'id', description: 'ID do convite (match) a ser cancelado', example: '123e4567-e89b-12d3-a456-426614174000', })
    async denyByStartup(@Param('id') id: string) {
        return this.matchService.denyByStartup(id);
    }


    //*Lista todos os convites para participar de desafio
    @Get('/pending')
    @Roles('STARTUP')
    @ApiOperation({ summary: 'Retorna todas as solicitações pendentes para participar de desafio.' })
    async pending(@CurrentUser() users: { startupId: string }) {
        return this.matchService.pendingByStartup(users.startupId)
    }

    //*Retorna todos os matchs
    @Get('/accept')
    @Roles('STARTUP')
    @ApiOperation({ summary: 'Retorna todos match dessa startup.' })
    async matchs(@CurrentUser() users: { startupId: string }) {
        return this.matchService.matchByChallenge(users.startupId)
    }

}