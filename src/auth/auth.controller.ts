import { Body, ConflictException, Controller, ForbiddenException, Post, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";
import { GenerateInviteDto } from "./dto/generate-invite.dto";
import { JwtAuthGuard } from "./guards/jwt.guard";
import { Roles } from "src/decorators/roles.decorator";
import { typeUser } from "@prisma/client";
import { CurrentUser } from "src/decorators/current-user.decorator";
import { PrismaService } from "src/prisma/prisma.service";
import { MailerService } from "src/mail/MailerService.service";
import { RegisterUserDto } from "./dto/register-user.dto";
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private prisma: PrismaService, private mail: MailerService) { }

  @Post('login')
  @ApiBody({ type: LoginDto })
  @ApiOperation({ summary: 'Logar usuarios' })
  @ApiCreatedResponse({ description: 'Usuário logado com sucesso.' })
  @ApiConflictResponse({ description: 'Email ou senha incorretos.' })
  async login(@Body() credenciais: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(credenciais);
  }

  @Post('/invite')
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

    let finalEnterpriseId: string | null = null;

    console.log(user);
    // Regras por tipo de usuário
    if (user.type_user === typeUser.MANAGER) {
      if (!user.enterpriseId) {
        throw new ForbiddenException('Gestor não vinculado a uma empresa.');
      }
      finalEnterpriseId = user.enterpriseId;

      if (type_user !== typeUser.EVALUATOR && type_user !== typeUser.COMMON && type_user !== typeUser.MANAGER) {
        throw new ForbiddenException(
          'Gestores só podem convidar avaliadores ou usuários comuns.'
        );
      }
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
    const token = this.authService.generateInviteToken({
      email,                  // email do convidado
      type_user,              // tipo do usuário
      enterpriseId: finalEnterpriseId, // empresa final
    });

    await this.prisma.convite.create({
      data: {
        email,
        enterpriseId: finalEnterpriseId,
        type_user,
        token
      },
    });
    //Envia e-mail
    await this.mail.sendRegistrationLink(email, enterprise.name, token);

    // Retorna link para referência
    const inviteLink = `${process.env.APP_URL}/register?token=${token}`;
    return { link: inviteLink };
  }

  @Post('register')
  @ApiOperation({ summary: 'Registrar usuarios' })
  @ApiBody({ description: 'Cadastro do usuário, coloque aqui o token gerado na rota de auth/invite', type: RegisterUserDto })
  @ApiCreatedResponse({ description: 'Usuário registrado com sucesso.' })
  @ApiConflictResponse({ description: 'Email já está em uso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  async register(@Body() dto: RegisterUserDto) {
    return this.authService.register(dto);
  }

}
