import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";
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
