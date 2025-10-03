import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt.guard";
import { InviteService } from "./invite.service";
import { ApiBearerAuth, ApiBody, ApiOperation } from "@nestjs/swagger";
import { Roles } from "src/decorators/roles.decorator";
import { typeUser } from "@prisma/client";
import { CurrentUser } from "src/decorators/current-user.decorator";
import { InviteDto } from "./dto/create_invite.dto";

@Controller('invite')
export class InviteController {
    constructor(private inviteService: InviteService) { }
    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'rota para gerar convite de acesso, ao clicar em execute um email com o link para registro é enviado, token gerado aqui é necessário ao registar-se' })
    @ApiBody({ description: 'email e tipo do usuario a ser cadastrado, usuario so é "associado" a empresa do gestor logado', type: InviteDto })
    async invite(@Body() body: InviteDto, @CurrentUser('enterpriseId') enterpriseId: string) {
        return this.inviteService.createInvite(body, enterpriseId);
    }
}