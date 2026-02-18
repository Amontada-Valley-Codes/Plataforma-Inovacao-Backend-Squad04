import { Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "src/Common/auth/guards/jwt.guard";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { ApiBearerAuth, ApiOperation, ApiParam } from "@nestjs/swagger";
import { Roles } from "src/Common/decorators/roles.decorator";
import { CurrentUser } from "src/Common/decorators/current-user.decorator";
import { MatchService } from "./match.service";

@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('match')
export class MatchController {
    constructor(private readonly matchService: MatchService) { }

    //*sugestões das startups que mais são aderentes a resolverem aquele desafio
    // @Get('startup/:id/suggestions')
    // @Roles('MANAGER')
    // @ApiParam({ name: 'id', description: 'ID do desafio (Challenge) do qual as startups serão indicadas.', example: '1e5b7c9a-1234-4f67-8d90-abcdef123456', })
    // @ApiOperation({ summary: ' Lista com as 5 startups mais aderentes ao desafio.' })
    // async getSuggestions(@Param('id') id: string, @CurrentUser() users: { enterpriseId: string }) {
    //     return this.matchService.suggestStartups(id, users.enterpriseId);
    // }

    //*Cria um convite da empresa para a startup
    @Post(':idStartup/challenge/:challengeId')
    @Roles('MANAGER')
    @ApiOperation({ summary: 'Empresa convida startup para o desafio.' })
    @ApiParam({ name: 'idStartup', description: 'ID da startup', example: '123e4567-e89b-12d3-a456-426614174000' })
    @ApiParam({ name: 'challengeId', description: 'ID do desafio', example: '123e4567-e89b-12d3-a456-426614174000', })
    async inviteChallenge(@Param('idStartup') idStartup: string, @Param('challengeId') challengeId: string, @CurrentUser() users: { enterpriseId: string }) {
        return this.matchService.inviteChallenge(idStartup, challengeId, users.enterpriseId)
    }

    //*Empresa aceita solicitação de startup para participar do desafio.
    @Patch(':id/accept')
    @Roles('MANAGER')
    @ApiOperation({ summary: 'Empresa aceita solicitação de startup para participar do desafio.' })
    @ApiParam({ name: 'id', description: 'ID da solicitação de convite', example: '123e4567-e89b-12d3-a456-426614174000' })
    async accept(@Param('id') id: string) {
        return this.matchService.acceptEnterprise(id)
    }

    //*Empresa cancela convite/solicitação para paticipar de desafio.
    @Patch('/:id/deny/invite')
    @Roles('MANAGER')
    @ApiOperation({
        summary: 'Cancelar convite ou solicitação de participação em desafio',
        description: 'Permite que a empresa cancele um convite enviado ou uma solicitação de participação feita pela startup em um desafio. Após o cancelamento, não será possível criar um novo convite ou candidatura para o mesmo par de empresa e desafio.',
    })
    @ApiParam({ name: 'id', description: 'ID do convite (match) a ser cancelado', example: '123e4567-e89b-12d3-a456-426614174000' })
    async denyByStartup(@Param('id') id: string) {
        return this.matchService.denyByEnterprise(id);
    }

    //*Lista startups que tem match com desafios da empresa(retorno de resposta(startup e desafio))
    @Get('/accept')
    @Roles('MANAGER')
    @ApiOperation({ summary: 'Retornar startups com a quantidade de matches em desafios da empresa do usuário.' })
    async matchs(@CurrentUser() users: { enterpriseId: string }) {
        return this.matchService.matchByStartup(users.enterpriseId)
    }

    //*Lista as solicitações para participar de desafio da empresa
    @Get('pending')
    @Roles('MANAGER')
    @ApiOperation({ summary: 'Retorna todas as solicitações pendentes enviadas por startups para participar dos desafios da empresa logada.' })
    async pending(@CurrentUser() users: { enterpriseId: string }) {
        return this.matchService.pendingByEnterprise(users.enterpriseId)
    }

    //*Retorna todas as solicitações pendentes enviadas pela empresa para startups participarem de seus desafios.
    @Get('pending/enterprise/invite')
    @Roles('MANAGER')
    @ApiOperation({ summary: 'Retorna todas as solicitações pendentes enviadas pela empresa para startups participarem de seus desafios.' })
    async pendingInviteEnterprise(@CurrentUser() users: { enterpriseId: string }) {
        return this.matchService.pendingInviteEnterprise(users.enterpriseId)
    }

}