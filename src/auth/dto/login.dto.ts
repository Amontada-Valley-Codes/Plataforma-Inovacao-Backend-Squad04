import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator'

export class LoginDto {

  @ApiProperty({
    example: 'flavia@email.com',
    description: 'Email válido do usuário'
  })
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @IsNotEmpty({ message: 'O e-mail é obrigatório.' })
  email: string;

  @ApiProperty({ example: 'senha123', description: 'Senha com no mínimo 6 caracteres' })
  @IsString()
  @IsNotEmpty({ message: 'a senha é obrigatório.' })
  @MinLength(6, { message: 'A senha deve ter ao menos 6 caracteres.' })
  password: string;

}