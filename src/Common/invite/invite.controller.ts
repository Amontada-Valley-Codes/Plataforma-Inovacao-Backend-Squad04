import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt.guard";
import { InviteService } from "./invite.service";
import { ApiBearerAuth, ApiBody, ApiConflictResponse, ApiForbiddenResponse, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { Roles } from "src/Common/decorators/roles.decorator";
import { typeUser } from "@prisma/client";
import { CurrentUser } from "src/Common/decorators/current-user.decorator";
import { InviteDto } from "./dto/create_invite.dto";
import { RolesGuard } from "src/Common/auth/guards/roles.guard";
import { RequestPasswordResetDto } from "./dto/request-password-reset.dto";

@Controller('invite')
export class InviteController {
    constructor(private inviteService: InviteService) { }


    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @ApiBearerAuth()
    @Roles('MANAGER')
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

    @Post('request')
    @ApiOperation({
        summary: 'Solicitar recuperação de senha',
        description:
            'Envia um link contendo um token seguro para redefinir a senha. Por segurança, a resposta não revela se o e-mail está ou não cadastrado.',
    })
    @ApiBody({
        description: 'E-mail do usuário para envio do link de recuperação.',
        type: RequestPasswordResetDto,
    })
    @ApiResponse({
        status: 200,
        description:
            'Mensagem enviada para o e-mail caso exista. A resposta é sempre neutra.',
        schema: {
            example: {
                message: 'Se o e-mail estiver cadastrado, você receberá um email para redefinir sua senha.',
                passwordResetId: 'e5d1f1c7-3f41-4c2e-a9e6-9a1a2cb6f922',
                token: 'f8c2c5ce-9e0d-4a4f-8f24-3ad3bd87f991',
                zap: 'https://meusistema.com/reset/f8c2c5ce-9e0d-4a4f-8f24-3ad3bd87f991',
                expiresAt: '2025-01-05T15:30:00.000Z',
            },
        },
    })
    async requestPasswordReset(@Body() body: RequestPasswordResetDto) {
        return this.inviteService.requestPasswordReset(body.email);
    }
}