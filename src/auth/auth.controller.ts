import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterUserDto } from "./dto/register-user.dto";
import { LoginDto } from "./dto/login.dto";
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiProperty, ApiTags } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";
import { GenerateInviteDto } from "./dto/generate-invite.dto";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    @ApiBody({ type: LoginDto })
    @ApiCreatedResponse({ description: 'Usuário logado com sucesso.' })
    @ApiConflictResponse({ description: 'Email ou senha incorretos.' })
    async login(@Body() credenciais: LoginDto): Promise<LoginResponseDto> {
        return this.authService.login(credenciais);
    }

    @Post()
    @ApiOperation({ summary: 'Enviar um convite' })
    create(@Body() dto: GenerateInviteDto) {
        return this.authService.invite(dto);
    }

    @Post('register')
    @ApiCreatedResponse({ description: 'Usuário registrado com sucesso.' })
    @ApiConflictResponse({ description: 'Email já está em uso.' })
    @ApiBadRequestResponse({ description: 'Dados inválidos.' })
    async register(@Body() dto: RegisterUserDto) {
        return this.authService.register(dto);
    }

}
