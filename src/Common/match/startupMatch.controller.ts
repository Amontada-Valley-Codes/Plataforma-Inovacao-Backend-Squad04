import { Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "src/Common/auth/guards/jwt.guard";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse } from "@nestjs/swagger";
import { CurrentUser } from "src/Common/decorators/current-user.decorator";
import { MatchService } from "./match.service";
import { Roles } from "src/Common/decorators/roles.decorator";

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
    @ApiOperation({
        summary: 'startup solicita participar do desafio.', description: `
Regras de negócio:

- Caso NÃO exista Match para o desafio e startup, a candidatura será criada com status PENDING.
- Caso exista Match com status CANCELED, uma nova candidatura poderá ser criada.
- Caso exista Match com status PENDING, será retornado erro informando que já existe solicitação pendente.
- Caso exista Match com status ACCEPTED, será retornado erro informando que já existe vínculo ativo.
`
    })
    @ApiResponse({
        status: 201,
        description: 'Candidatura criada com sucesso.'
    })
    @ApiResponse({
        status: 400,
        description: 'Já existe uma solicitação pendente ou vínculo ativo para este desafio.'
    })
    async inviteStartup(@Param('challengeId') challengeId: string, @Param('enterpriseId') enterpriseId: string, @CurrentUser() users: { startupId: string }) {
        return this.matchService.candidate(challengeId, users.startupId, enterpriseId)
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


    //* Lista todas as solicitações enviadas pela startup para participar de desafios (ainda pendentes de aprovação)
    @Get('/pending')
    @Roles('STARTUP')
    @ApiOperation({ summary: 'Retorna todas as solicitações enviadas pela startup para participar de desafios que ainda estão pendentes de análise.' })
    async pending(@CurrentUser() users: { startupId: string }) {
        return this.matchService.pendingByStartup(users.startupId)
    }

    //* Lista todos os convites recebidos pela startup para participar de desafios (ainda pendentes de resposta)
    @Get('/pending/invitation')
    @Roles('STARTUP')
    @ApiOperation({ summary: 'Retorna todos os convites recebidos pela startup para participar de desafios que ainda aguardam resposta.' })
    async invitePendingStartup(@CurrentUser() users: { startupId: string }) {
        return this.matchService.invitePendingStartup(users.startupId)
    }

    //*Retorna todos os matchs
    @Get('/accept')
    @Roles('STARTUP')
    @ApiOperation({ summary: 'Retorna todos match dessa startup.' })
    async matchs(@CurrentUser() users: { startupId: string }) {
        return this.matchService.matchByChallenge(users.startupId)
    }

}