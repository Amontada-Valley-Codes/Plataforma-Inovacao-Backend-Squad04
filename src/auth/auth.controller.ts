import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterUserDto } from "./dto/register-user.dto";
import { LoginDto } from "./dto/login.dto";
import { ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiProperty, ApiTags } from "@nestjs/swagger";
import { LoginResponseDto } from "./dto/login-response.dto";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}
    @Post('registerADMIN')
    @ApiBody({type: RegisterUserDto})
     @ApiProperty({description:'Tipo de usuário: ADMINISTRADOR'})
    @ApiCreatedResponse({description: 'Usuário registrado com sucesso.'})
    @ApiConflictResponse({description: 'Email já está em uso.'})
    async registerADMIN(@Body() registerUserDto: RegisterUserDto) {
        return this.authService.registerADMIN(registerUserDto);


    }
      @Post('registerAVALI')
    @ApiBody({type: RegisterUserDto})
     @ApiProperty({description:'Tipo de usuário: avaliador'})
    @ApiCreatedResponse({description: 'Usuário registrado com sucesso.'})
    @ApiConflictResponse({description: 'Email já está em uso.'})
    async registerAVALI(@Body() registerUserDto: RegisterUserDto) {
        return this.authService.registerAVALI(registerUserDto);

    }
      @Post('registerCOMUM')
    @ApiBody({type: RegisterUserDto})
    @ApiProperty({description:'Tipo de usuário: COMUM'})
    @ApiCreatedResponse({description: 'Usuário registrado com sucesso.'})
    @ApiConflictResponse({description: 'Email já está em uso.'})
    async registerCOMUM(@Body() registerUserDto: RegisterUserDto) {
        return this.authService.registerCOMUM(registerUserDto);
    }
  @Post('registerGEST')
    @ApiBody({type: RegisterUserDto})
    @ApiProperty({description:'Tipo de usuário: GESTOR'})
    @ApiCreatedResponse({description: 'Usuário registrado com sucesso.'})
    @ApiConflictResponse({description: 'Email já está em uso.'})
    async registerGEST(@Body() registerUserDto: RegisterUserDto) {
        return this.authService.registerGEST(registerUserDto);

    }
    @Post('login')
    @ApiBody({type: LoginDto})
    @ApiCreatedResponse({description: 'Usuário logado com sucesso.'})
    @ApiConflictResponse({description: 'Email ou senha incorretos.'})
    async login(@Body() credenciais: LoginDto): Promise<LoginResponseDto> {
        return this.authService.login(credenciais);
    }

}
