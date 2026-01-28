import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";
import { RegisterUserDto } from "./dto/register-user.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { CompanySector } from "@prisma/client";

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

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
  @ApiBody({
    description: 'formulário registro de usuario',
    schema: {
      type: 'object',
      required: ['name', 'email', 'phone', 'password', 'token', 'images', 'sector'],
      properties: {
        name: { type: 'string', example: 'flávia' },
        email: { type: 'string', example: 'monteiroflaviaeduarda2gmail.com' },
        phone: { type: 'string', example: '11999999999' },
        sector: {
        type: 'string',
        enum: Object.values(CompanySector),
        example: CompanySector.OTHER, 
        description: 'Setor da empresa do usuário',
      },
        password: { type: 'string', example: 'senha123' },
        token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' }
      },
    },
  })
  @ApiCreatedResponse({ description: 'Usuário registrado com sucesso.' })
  @ApiConflictResponse({ description: 'Email já está em uso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  async register(@Body() data: RegisterUserDto) {
    return this.authService.register({
      ...data,
    })
  }

  @Post('reset')
  @ApiOperation({
    summary: 'Redefinir senha',
    description:
      'Redefine a senha do usuário validando token, expiração, e-mail e status do token.',
  })
  @ApiBody({
    type: ResetPasswordDto,
    description: 'Dados completos para redefinir a senha.',
  })
  @ApiResponse({
    status: 200,
    description: 'Senha redefinida com sucesso.',
    schema: {
      example: {
        message: 'Senha redefinida com sucesso!',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Token inválido, expirado ou dados inconsistentes.',
    schema: {
      example: {
        statusCode: 400,
        message: 'Token inválido ou expirado',
        error: 'Bad Request',
      },
    },
  })
  async resetPassword(@Body() data: ResetPasswordDto) {
    return this.authService.resetPassword(data);
  }

}

