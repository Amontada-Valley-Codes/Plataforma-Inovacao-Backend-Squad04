import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt.guard";
import { InviteService } from "./invite.service";
import { ApiBearerAuth, ApiBody, ApiOperation } from "@nestjs/swagger";
import { Roles } from "src/decorators/roles.decorator";
import { typeUser } from "@prisma/client";
import { GenerateInviteDto } from "../auth/dto/generate-invite.dto";
import { CurrentUser } from "src/decorators/current-user.decorator";

@Controller('invite')
export class InviteController {
    constructor(private inviteService: InviteService) { }
    @Post('/inviteNewUser')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @Roles(typeUser.MANAGER)
    @ApiOperation({ summary: 'rota para gerar convite de acesso, ao clicar em execute um email com o link para registro é enviado, token gerado aqui é necessário ao registar-se' })
    @ApiBody({ description: 'email e tipo do usuario a ser cadastrado, usuario so é "associado" a empresa do gestor logado', type: GenerateInviteDto })
    async generateLink(
        @Body() body: GenerateInviteDto,
        @CurrentUser() user: any
    ): Promise<{ link: string }> {
        const { type_user, email } = body;
        const link = await this.inviteService.createInvite(email, type_user, user);
        return { link };
    }
}