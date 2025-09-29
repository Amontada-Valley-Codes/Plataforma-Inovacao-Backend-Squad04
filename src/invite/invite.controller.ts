import { Body, ConflictException, Controller, ForbiddenException, Post, UseGuards } from '@nestjs/common';
import { InviteService } from './invite.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from 'src/decorators/roles.decorator';
import { UserType } from '@prisma/client';
import { GenerateInviteDto } from 'src/invite/dto/generate-invite.dto';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import type { Users } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { MailerService } from 'src/auth/MailerService';
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('invite')
export class InviteController {

    constructor(private inviteService: InviteService, private prisma: PrismaService, private email: MailerService) { }
    @Post('generate-link')
    @ApiOperation({ summary: 'Gera link de convite e envia e-mail.' })
    @Roles(UserType.ADMINISTRATOR, UserType.EVALUATOR)


    async generateLink(
        @Body() body: GenerateInviteDto,
        @CurrentUser() user: Users
    ): Promise<{ link: string }> {
        const { user_type, enterpriseId, email } = body;

        let finalEnterpriseId: string | null = null;

        // Regras por tipo de usuário
        if (user.user_type === UserType.EVALUATOR) {
            if (!user.enterpriseId) {
                throw new ForbiddenException('Gestor não vinculado a uma empresa.');
            }
            finalEnterpriseId = user.enterpriseId;

            if (user_type !== UserType.EVALUATOR && user_type !== UserType.COMMON) {
                throw new ForbiddenException(
                    'Gestores só podem convidar avaliadores ou usuários comuns.'
                );
            }
        }

        if (user.user_type === UserType.ADMINISTRATOR) {
            if (!enterpriseId) {
                throw new ForbiddenException('Administrador deve especificar o ID da empresa.');
            }
            finalEnterpriseId = enterpriseId;
        }

        // Garante que finalEnterpriseId está definido
        if (!finalEnterpriseId) {
            throw new ForbiddenException('Usuário não tem permissão para gerar convite.');
        }

        // Busca empresa no banco
        const enterprise = await this.prisma.enterprise.findUnique({
            where: { id: finalEnterpriseId },
        });
        if (!enterprise) {
            throw new ForbiddenException('Empresa não encontrada.');
        }

        const emails = await this.prisma.users.findUnique({ where: { email } })
        if (emails) throw new ConflictException('usuario já cadastrado')
        // Gera token de convite
        const token = this.inviteService.generateInviteToken({
            email,                  // email do convidado
            user_type,              // tipo do usuário
            enterpriseId: finalEnterpriseId, // empresa final
        });

        await this.prisma.invitation.create({
            data: {
                email,
                enterpriseId: finalEnterpriseId,
                user_type,
                token
            },
        });
        // Envia e-mail
        await this.email.sendRegistrationLink(email, enterprise.name, token);

        // Retorna link para referência
        const inviteLink = `${process.env.APP_URL}/register?token=${token}`;
        return { link: inviteLink };
    }

}
