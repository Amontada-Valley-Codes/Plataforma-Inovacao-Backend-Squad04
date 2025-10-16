import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiOperation } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";
import { RegisterUserDto } from "./dto/register-user.dto";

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
      required: ['name', 'email', 'phone', 'password', 'token', 'images'],
      properties: {
        name: { type: 'string', example: 'flávia' },
        email: { type: 'string', example: 'monteiroflaviaeduarda2gmail.com' },
        phone: { type: 'string', example: '11999999999' },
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

}

