import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt.guard";
import { InviteService } from "./invite.service";
import { ApiBearerAuth, ApiBody, ApiConflictResponse, ApiForbiddenResponse, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { Roles } from "src/decorators/roles.decorator";
import { typeUser } from "@prisma/client";
import { CurrentUser } from "src/decorators/current-user.decorator";
import { InviteDto } from "./dto/create_invite.dto";
import { RolesGuard } from "src/auth/guards/roles.guard";

@Controller('invite')
export class InviteController {
    constructor(private inviteService: InviteService) { }
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER)
    @ApiForbiddenResponse({ description: 'Empresa não encontrada.' })
    @ApiConflictResponse({ description: 'Usuário já cadastrado ou convite já enviado.' })

    @ApiOperation({
        summary: 'Gerar convite de acesso. Ao executar, um email com o link de registro é enviado. O token gerado aqui é necessário no registro.'
    })
    @ApiBody({
        description: 'Email e tipo do usuário a ser cadastrado. O usuário será associado automaticamente à empresa do gestor logado.',
        type: InviteDto,
    })
    @ApiResponse({ status: 201, description: 'convite enviado com sucesso.' })
    async invite(@Body() body: InviteDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.inviteService.createInvite(body, enterpriseId);
    }
}